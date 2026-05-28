import * as dotenv from 'dotenv'
dotenv.config()

import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import * as fs from 'fs'
import * as path from 'path'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

const seedData = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../data/seed.json'), 'utf-8')
)

async function main() {
  console.log('Clearing existing data...')
  await prisma.lessonPlan.deleteMany({})
  await prisma.textbook.deleteMany({})

  console.log(`Seeding ${seedData.length} textbooks...`)
  await prisma.textbook.createMany({ data: seedData, skipDuplicates: true })
  console.log(`Done. Seeded ${seedData.length} textbooks.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
