import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { buildPrompt } from '@/lib/prompt-builder'
import { callDeepSeek } from '@/lib/deepseek'
import { DetailLevel } from '@/lib/section-definitions'

export const maxDuration = 60

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = session.userId

  const body = await req.json()
  const {
    textbookId,
    sectionConfig,
    extraRequirements,
    batchId,
    retryLessonPlanId,
  }: {
    textbookId: string
    sectionConfig: Record<string, DetailLevel>
    extraRequirements?: string
    batchId: string
    retryLessonPlanId?: string
  } = body

  let planId: string

  if (retryLessonPlanId) {
    // Retry mode
    const existing = await prisma.lessonPlan.findUnique({
      where: { id: retryLessonPlanId },
    })
    if (!existing || existing.userId !== userId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    if (existing.status !== 'failed') {
      return NextResponse.json({ error: 'Conflict: plan is not in failed state' }, { status: 409 })
    }
    planId = retryLessonPlanId
  } else {
    // New generation mode (sequential, no transaction to support connection pooling)
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    if (user.quotaUsed >= user.quota) {
      return NextResponse.json({ error: 'Quota exceeded' }, { status: 403 })
    }

    await prisma.user.update({
      where: { id: userId },
      data: { quotaUsed: { increment: 1 } },
    })

    const plan = await prisma.lessonPlan.create({
      data: {
        userId,
        textbookId,
        batchId,
        sectionConfig,
        status: 'pending',
        inputSnapshot: { sectionConfig, extraRequirements },
        modelName: 'deepseek-chat',
        promptVersion: 'v1',
      },
    })
    planId = plan.id
  }

  // Update status to generating
  await prisma.lessonPlan.update({
    where: { id: planId },
    data: { status: 'generating' },
  })

  const textbook = await prisma.textbook.findUnique({ where: { id: textbookId } })
  if (!textbook) {
    await prisma.lessonPlan.update({
      where: { id: planId },
      data: { status: 'failed', errorMessage: 'Textbook not found' },
    })
    return NextResponse.json({ error: 'Textbook not found' }, { status: 404 })
  }

  const prompt = buildPrompt(textbook, sectionConfig, extraRequirements)
  const startTime = Date.now()

  let stream: ReadableStream<Uint8Array>
  let fullTextPromise: Promise<string>

  try {
    const result = await callDeepSeek(prompt)
    stream = result.stream
    fullTextPromise = result.fullTextPromise
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'DeepSeek API call failed'
    await prisma.lessonPlan.update({
      where: { id: planId },
      data: { status: 'failed', errorMessage },
    })
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }

  // Update DB after stream completes (runs in background while client reads stream)
  fullTextPromise
    .then(async (fullText) => {
      const durationMs = Date.now() - startTime
      const tokenCost = Math.ceil(fullText.length / 4)
      await prisma.lessonPlan.update({
        where: { id: planId },
        data: {
          markdownContent: fullText,
          status: 'completed',
          durationMs,
          tokenCost,
        },
      })
    })
    .catch(async (err) => {
      const errorMessage = err instanceof Error ? err.message : 'Stream error'
      await prisma.lessonPlan.update({
        where: { id: planId },
        data: { status: 'failed', errorMessage },
      })
    })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
