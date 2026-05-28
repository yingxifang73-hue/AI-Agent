import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = session.userId

  const batchId = req.nextUrl.searchParams.get('batchId')
  if (!batchId) {
    return NextResponse.json({ error: 'batchId is required' }, { status: 400 })
  }

  // Timeout degradation: mark stale "generating" plans as failed
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
  await prisma.lessonPlan.updateMany({
    where: {
      batchId,
      userId,
      status: 'generating',
      updatedAt: { lt: fiveMinutesAgo },
    },
    data: {
      status: 'failed',
      errorMessage: '生成超时',
    },
  })

  const plans = await prisma.lessonPlan.findMany({
    where: { batchId, userId },
  })

  return NextResponse.json({ plans })
}
