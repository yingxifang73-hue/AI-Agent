import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function POST() {
  const user = await prisma.user.create({
    data: {
      isGuest: true,
      quota: 50,
      quotaUsed: 0,
    },
  })

  const session = await getSession()
  session.userId = user.id
  await session.save()

  return NextResponse.json({ userId: user.id })
}
