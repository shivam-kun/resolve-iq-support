import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  User,
  Shield,
  CheckCircle,
  Pencil,
  Send,
  Sparkles,
  MessageSquare,
  Clock,
  Zap,
} from "lucide-react";
import prisma from "@/lib/prisma";

/* ── Helper Functions ── */

function getSentimentEmoji(score: number | null): string {
  if (score === null) return "😐";
  if (score < -0.3) return "😡";
  if (score < 0) return "😟";
  if (score < 0.3) return "😐";
  if (score < 0.6) return "🙂";
  return "😄";
}

function getSentimentLabel(score: number | null): string {
  if (score === null) return "Neutral";
  if (score < -0.3) return "Negative";
  if (score < 0) return "Slightly Negative";
  if (score < 0.3) return "Neutral";
  if (score < 0.6) return "Positive";
  return "Very Positive";
}

function getPriorityColor(priority: string): string {
  switch (priority) {
    case "URGENT":
      return "text-red-400 border-red-500/50 bg-red-500/10";
    case "HIGH":
      return "text-orange-400 border-orange-500/50 bg-orange-500/10";
    case "MEDIUM":
      return "text-yellow-400 border-yellow-500/50 bg-yellow-500/10";
    case "LOW":
      return "text-green-400 border-green-500/50 bg-green-500/10";
    default:
      return "text-muted-foreground";
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case "OPEN":
      return "border-blue-500/50 bg-blue-500/10 text-blue-400";
    case "IN_PROGRESS":
      return "border-yellow-500/50 bg-yellow-500/10 text-yellow-400";
    case "WAITING_ON_CUSTOMER":
      return "border-purple-500/50 bg-purple-500/10 text-purple-400";
    case "RESOLVED":
      return "border-green-500/50 bg-green-500/10 text-green-400";
    case "CLOSED":
      return "border-muted-foreground/50 bg-muted/50 text-muted-foreground";
    default:
      return "";
  }
}

function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-IN", {
    dateStyle: "medium",
  });
}

/* ── Page Component ── */

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ ticketId: string }>;
}) {
  const { ticketId } = await params;

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: {
      createdBy: true,
      assignedTo: true,
      messages: {
        orderBy: { createdAt: "asc" },
        include: {
          user: true,
        },
      },
    },
  });

  if (!ticket) {
    notFound();
  }

  const confidencePercent =
    ticket.confidenceScore !== null
      ? Math.round(ticket.confidenceScore * 100)
      : null;

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      {/* ── Back Button ── */}
      <Link href="/tickets">
        <Button
          variant="ghost"
          className="gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Tickets
        </Button>
      </Link>

      {/* ── Ticket Header Card ── */}
      <Card className="border-primary/30 overflow-hidden">
        {/* Gradient accent bar at the top */}
        <div className="h-1 w-full bg-gradient-to-r from-primary via-accent to-primary" />

        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3 flex-1">
              {/* Title Row */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-3xl">
                  {getSentimentEmoji(ticket.sentimentScore)}
                </span>
                <CardTitle className="text-2xl">{ticket.title}</CardTitle>
              </div>

              {/* Badges Row */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant="outline"
                  className={getStatusColor(ticket.status)}
                >
                  {ticket.status.replace(/_/g, " ")}
                </Badge>
                <Badge
                  variant="outline"
                  className={getPriorityColor(ticket.priority)}
                >
                  {ticket.priority}
                </Badge>
                {ticket.suggestedAction && (
                  <Badge
                    variant={
                      ticket.suggestedAction === "AUTO_REPLY"
                        ? "default"
                        : "outline"
                    }
                    className={
                      ticket.suggestedAction === "ESCALATE"
                        ? "border-destructive text-destructive bg-destructive/10"
                        : ticket.suggestedAction === "AUTO_REPLY"
                        ? "bg-primary/20 text-primary border-primary/30"
                        : ""
                    }
                  >
                    <Zap className="h-3 w-3 mr-1" />
                    {ticket.suggestedAction.replace(/_/g, " ")}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-secondary/30 border border-border/50">
            {/* AI Confidence */}
            <div className="space-y-2">
              <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                AI Confidence
              </span>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2.5 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 rounded-full"
                    style={{
                      width: `${confidencePercent ?? 0}%`,
                    }}
                  />
                </div>
                <span className="font-bold text-accent text-sm min-w-[3rem] text-right">
                  {confidencePercent !== null ? `${confidencePercent}%` : "N/A"}
                </span>
              </div>
            </div>

            {/* Sentiment */}
            <div className="space-y-2">
              <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                Sentiment
              </span>
              <p className="font-medium text-sm">
                {ticket.sentimentScore !== null
                  ? `${ticket.sentimentScore > 0 ? "+" : ""}${ticket.sentimentScore.toFixed(2)}`
                  : "N/A"}{" "}
                <span className="text-muted-foreground">
                  ({getSentimentLabel(ticket.sentimentScore)})
                </span>
              </p>
            </div>

            {/* Created by */}
            <div className="space-y-2">
              <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                Created By
              </span>
              <p className="font-medium text-sm">
                {ticket.createdBy?.name || "Unknown User"}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{formatDate(ticket.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="pt-2">
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-2 font-semibold">
              Description
            </h3>
            <p className="text-sm leading-relaxed text-foreground/90">
              {ticket.description}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ── Conversation / Chat Area ── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Conversation</h2>
          <span className="text-sm text-muted-foreground">
            ({ticket.messages.length}{" "}
            {ticket.messages.length === 1 ? "message" : "messages"})
          </span>
        </div>

        {/* Messages List */}
        {ticket.messages.length === 0 ? (
          <Card className="border-border/50 border-dashed">
            <CardContent className="py-12 text-center space-y-3">
              <MessageSquare className="h-10 w-10 text-muted-foreground/40 mx-auto" />
              <p className="text-muted-foreground">
                No messages in this conversation yet.
              </p>
              <p className="text-xs text-muted-foreground/60">
                Messages will appear here once the AI or an agent responds.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {ticket.messages.map((message) => {
              const isUser = message.senderType === "USER";
              const isAI = message.senderType === "AI";
              const isAgent = message.senderType === "AGENT";

              return (
                <div
                  key={message.id}
                  className={`flex ${isUser ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-5 py-4 space-y-3 shadow-sm ${
                      isUser
                        ? "bg-muted border border-border rounded-bl-sm"
                        : isAI
                        ? "bg-primary/10 border border-primary/20 rounded-br-sm"
                        : "bg-blue-500/10 border border-blue-500/20 rounded-br-sm"
                    }`}
                  >
                    {/* Sender Label */}
                    <div className="flex items-center gap-2 text-xs">
                      {isUser && (
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                      {isAI && (
                        <Bot className="h-3.5 w-3.5 text-primary" />
                      )}
                      {isAgent && (
                        <Shield className="h-3.5 w-3.5 text-blue-400" />
                      )}
                      <span
                        className={`font-semibold ${
                          isUser
                            ? "text-muted-foreground"
                            : isAI
                            ? "text-primary"
                            : "text-blue-400"
                        }`}
                      >
                        {isUser
                          ? message.user?.name || "Customer"
                          : isAI
                          ? "✨ AI Assistant"
                          : message.user?.name || "Agent"}
                      </span>
                      <span className="text-muted-foreground/60">·</span>
                      <span className="text-muted-foreground/60">
                        {formatTime(message.createdAt)}
                      </span>
                    </div>

                    {/* Message Content */}
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {message.content}
                    </p>

                    {/* Action Buttons — only on AI messages */}
                    {isAI && (
                      <div className="flex items-center gap-2 pt-2 border-t border-primary/10">
                        <Button
                          size="sm"
                          className="gap-1.5 h-8 text-xs bg-accent/90 hover:bg-accent text-accent-foreground"
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                          Approve &amp; Send
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 h-8 text-xs border-primary/30 hover:bg-primary/10"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Reply Input Area ── */}
      <Card className="border-primary/20">
        <CardContent className="pt-5 pb-4 space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold uppercase tracking-wider">
            <Send className="h-3.5 w-3.5" />
            Manual Reply
          </div>
          <textarea
            placeholder="Type your reply here..."
            rows={3}
            className="w-full rounded-xl bg-secondary/50 border border-border text-sm p-4 placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 resize-none transition-all"
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs border-border hover:bg-secondary"
            >
              Cancel
            </Button>
            <Button size="sm" className="gap-1.5 text-xs">
              <Send className="h-3.5 w-3.5" />
              Send Reply
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}