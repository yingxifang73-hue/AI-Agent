import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  const textbooks = await prisma.textbook.findMany({
    orderBy: [
      { version: 'asc' },
      { grade: 'asc' },
      { semester: 'asc' },
      { unitNumber: 'asc' },
    ],
  })
  return NextResponse.json({ textbooks })
}
