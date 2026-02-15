/**
 * Ticket Service - Business Logic for Ticket Management
 * 
 * Handles all ticket-related operations:
 * - CRUD operations
 * - Status transitions
 * - Assignment logic
 * - Integration with Decision Engine
 */

import prisma from '@/lib/prisma';
import { evaluateTicket } from './decision-engine';
import type { Ticket, TicketStatus, TicketPriority, Message } from '@prisma/client';

export interface CreateTicketInput {
  title: string;
  description: string;
  priority?: TicketPriority;
  createdById: string;
}

export interface UpdateTicketInput {
  title?: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  assignedToId?: string | null;
}

/**
 * Creates a new support ticket and triggers AI evaluation
 */
export async function createTicket(input: CreateTicketInput): Promise<Ticket> {
  const ticket = await prisma.ticket.create({
    data: {
      title: input.title,
      description: input.description,
      priority: input.priority || 'MEDIUM',
      createdById: input.createdById,
      status: 'OPEN',
      // Create the user's description as the first message in the conversation
      messages: {
        create: [
          {
            content: input.description,
            senderType: 'USER',
            userId: input.createdById,
          },
        ],
      },
    },
    include: {
      createdBy: true,
      assignedTo: true,
      messages: true,
    },
  });

  // Trigger AI evaluation asynchronously
  evaluateTicket(ticket.id).catch(error => {
    console.error(`Failed to evaluate ticket ${ticket.id}:`, error);
  });

  return ticket;
}

/**
 * Retrieves a ticket by ID with all relations
 */
export async function getTicketById(ticketId: string) {
  return prisma.ticket.findUnique({
    where: { id: ticketId },
    include: {
      createdBy: true,
      assignedTo: true,
      messages: {
        orderBy: { createdAt: 'asc' },
        include: {
          user: true,
        },
      },
    },
  });
}

/**
 * Lists tickets with filtering and pagination
 */
export async function listTickets(params: {
  status?: TicketStatus;
  priority?: TicketPriority;
  assignedToId?: string;
  createdById?: string;
  page?: number;
  pageSize?: number;
}) {
  const { status, priority, assignedToId, createdById, page = 1, pageSize = 20 } = params;

  const where: any = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (assignedToId) where.assignedToId = assignedToId;
  if (createdById) where.createdById = createdById;

  const [tickets, total] = await Promise.all([
    prisma.ticket.findMany({
      where,
      include: {
        createdBy: true,
        assignedTo: true,
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.ticket.count({ where }),
  ]);

  return {
    tickets,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

/**
 * Updates a ticket
 */
export async function updateTicket(ticketId: string, input: UpdateTicketInput): Promise<Ticket> {
  return prisma.ticket.update({
    where: { id: ticketId },
    data: input,
    include: {
      createdBy: true,
      assignedTo: true,
    },
  });
}

/**
 * Assigns a ticket to an agent
 */
export async function assignTicket(ticketId: string, agentId: string): Promise<Ticket> {
  return prisma.ticket.update({
    where: { id: ticketId },
    data: {
      assignedToId: agentId,
      status: 'IN_PROGRESS',
    },
    include: {
      createdBy: true,
      assignedTo: true,
    },
  });
}

/**
 * Closes a ticket
 */
export async function closeTicket(ticketId: string): Promise<Ticket> {
  return prisma.ticket.update({
    where: { id: ticketId },
    data: {
      status: 'CLOSED',
    },
    include: {
      createdBy: true,
      assignedTo: true,
    },
  });
}

/**
 * Adds a message to a ticket
 */
export async function addMessage(params: {
  ticketId: string;
  content: string;
  senderType: 'USER' | 'AI' | 'AGENT';
  userId?: string;
}): Promise<Message> {
  const message = await prisma.message.create({
    data: {
      ticketId: params.ticketId,
      content: params.content,
      senderType: params.senderType,
      userId: params.userId,
    },
    include: {
      user: true,
      ticket: true,
    },
  });

  // Update ticket's updatedAt timestamp
  await prisma.ticket.update({
    where: { id: params.ticketId },
    data: { updatedAt: new Date() },
  });

  return message;
}

/**
 * Gets ticket statistics for dashboard
 */
export async function getTicketStats() {
  const [total, open, inProgress, resolved, closed] = await Promise.all([
    prisma.ticket.count(),
    prisma.ticket.count({ where: { status: 'OPEN' } }),
    prisma.ticket.count({ where: { status: 'IN_PROGRESS' } }),
    prisma.ticket.count({ where: { status: 'RESOLVED' } }),
    prisma.ticket.count({ where: { status: 'CLOSED' } }),
  ]);

  return {
    total,
    byStatus: {
      open,
      inProgress,
      resolved,
      closed,
    },
  };
}
