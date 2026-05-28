import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession()
  if (!session.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const plan = await prisma.lessonPlan.findUnique({ where: { id: params.id } })
  if (!plan || plan.userId !== session.userId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json({ plan })
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession()
  if (!session.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const plan = await prisma.lessonPlan.findUnique({ where: { id: params.id } })
  if (!plan || plan.userId !== session.userId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  if (plan.status !== 'completed') {
    return NextResponse.json({ error: 'Can only edit completed plans' }, { status: 400 })
  }

  const { markdownContent }: { markdownContent: string } = await req.json()

  const updated = await prisma.lessonPlan.update({
    where: { id: params.id },
    data: { markdownContent },
  })

  return NextResponse.json({ plan: updated })
}
