import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import OpenAI from 'openai';

const prisma = new PrismaClient();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function GET() {
  try {
    const tickets = await prisma.ticket.findMany({
      include: {
        createdBy: true,
        assignedTo: true,
        messages: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(tickets);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description } = body;

    // 1. Default Customer Dhoondo/Banao
    let customer = await prisma.user.findFirst({ where: { role: 'CUSTOMER' } });
    if (!customer) {
      customer = await prisma.user.create({
        data: {
          email: 'customer@resolveiq.com',
          name: 'Default Customer',
          role: 'CUSTOMER',
        },
      });
    }

    console.log("🤖 AI Processing Ticket:", title);

    // 2. AI Analysis (Safe Mode)
    let aiData = {
      priority: 'MEDIUM',
      sentimentScore: 0,
      confidenceScore: 0,
      suggestedAction: 'HUMAN_HANDOFF',
      draftReply: "Thank you for contacting us. We are looking into your issue."
    };

    try {
      const prompt = `
        Analyze this support ticket.
        Title: "${title}"
        Description: "${description}"
        
        Output strictly in JSON format:
        - priority: (LOW, MEDIUM, HIGH, URGENT)
        - sentimentScore: (number -1.0 to 1.0)
        - confidenceScore: (number 0.0 to 1.0)
        - suggestedAction: (AUTO_REPLY, HUMAN_HANDOFF, ESCALATE)
        - draftReply: (Write a polite, professional response acting as support. Under 50 words.)
      `;

      const completion = await openai.chat.completions.create({
        messages: [
          { role: "system", content: "You are a helpful support AI. Return only JSON." }, 
          { role: "user", content: prompt }
        ],
        model: "gpt-4o", // Ya "gpt-3.5-turbo"
        response_format: { type: "json_object" },
      });

      aiData = JSON.parse(completion.choices[0].message.content || "{}");
    } catch (aiError) {
      console.error("⚠️ AI Failed, using default values:", aiError);
    }

    // 3. Database Save (Fixed: Removed extra fields)
    const newTicket = await prisma.ticket.create({
      data: {
        title,
        description,
        status: 'OPEN',
        priority: (aiData.priority || 'MEDIUM') as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT',
        sentimentScore: aiData.sentimentScore || 0,
        confidenceScore: aiData.confidenceScore || 0,
        suggestedAction: aiData.suggestedAction || 'HUMAN_HANDOFF',
        createdById: customer.id,

        // 🔥 FIX: Simplified Message Creation (Matches seed.ts)
        messages: {
          create: [
            // User Message
            { 
              content: description, 
              senderType: 'USER'
              // userId removed to prevent schema error
            },
            // AI Reply
            { 
              content: aiData.draftReply || "We are reviewing your request.", 
              senderType: 'AI' 
            }
          ]
        }
      },
      include: {
        messages: true
      }
    });

    return NextResponse.json(newTicket, { status: 201 });

  } catch (error) {
    console.error("❌ Error creating ticket:", error);
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}