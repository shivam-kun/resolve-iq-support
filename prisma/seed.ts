import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // 1. Create a Customer
  const customer = await prisma.user.upsert({
    where: { email: 'rahul@example.com' },
    update: {},
    create: {
      email: 'rahul@example.com',
      name: 'Rahul Sharma',
      role: 'CUSTOMER',
    },
  })

  // 2. Create an Agent
  const agent = await prisma.user.upsert({
    where: { email: 'support@resolveiq.com' },
    update: {},
    create: {
      email: 'support@resolveiq.com',
      name: 'AI Agent',
      role: 'AGENT',
    },
  })

  // 3. Create a High Priority Ticket (Angry User)
  await prisma.ticket.create({
    data: {
      title: 'Refund NOT processed yet!',
      description: 'I have been waiting for 10 days. This is a scam. I want my money back immediately!',
      status: 'OPEN',
      priority: 'HIGH',
      sentimentScore: -0.8,
      confidenceScore: 0.95,
      suggestedAction: 'ESCALATE',
      createdById: customer.id,
      messages: {
        create: [
          { content: 'Where is my money??', senderType: 'USER' }
        ]
      }
    }
  })

  // 4. Create a Low Priority Ticket (Happy User)
  await prisma.ticket.create({
    data: {
      title: 'How to update profile picture?',
      description: 'Just wanted to know how to change my avatar. Love the app!',
      status: 'OPEN',
      priority: 'LOW',
      sentimentScore: 0.9,
      confidenceScore: 0.99,
      suggestedAction: 'AUTO_REPLY',
      createdById: customer.id,
      messages: {
        create: [
          { content: 'Help needed with profile pic.', senderType: 'USER' }
        ]
      }
    }
  })

  console.log('✅ Seed successful! Created 2 users and 2 tickets.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })