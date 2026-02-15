import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateTicketDialog } from "@/components/create-ticket-dialog";
import Link from "next/link";
import prisma from "@/lib/prisma";

function getSentimentEmoji(score: number | null): string {
  if (score === null) return "😐";
  if (score < -0.3) return "😡";
  if (score < 0.3) return "😐";
  return "🙂";
}

export default async function TicketsPage() {
  const tickets = await prisma.ticket.findMany({
    include: {
      createdBy: true,
      assignedTo: true,
      messages: {
        take: 1,
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent gradient-animate">
            Tickets
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage and track support tickets
          </p>
        </div>
        <CreateTicketDialog />
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search tickets..."
            className="w-full pl-10 pr-4 py-2 bg-secondary border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <Button variant="outline" className="gap-2">
          <Filter className="h-4 w-4" />
          Filter
        </Button>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {tickets.length === 0 ? (
          <Card className="border-primary/20">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-lg font-medium text-muted-foreground">No tickets yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Click &quot;New Ticket&quot; to create your first support request.
              </p>
            </CardContent>
          </Card>
        ) : (
          tickets.map((ticket) => (
            <Link href={`/tickets/${ticket.id}`} key={ticket.id}>
              <Card className="border-primary/20 hover:border-primary/40 transition-all hover:shadow-lg cursor-pointer mb-4">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{getSentimentEmoji(ticket.sentimentScore)}</span>
                        <span className="text-sm font-mono text-muted-foreground">
                          {ticket.id.slice(0, 8)}...
                        </span>
                        <Badge
                          variant={
                            ticket.priority === "URGENT" || ticket.priority === "HIGH"
                              ? "destructive"
                              : "secondary"
                          }
                        >
                          {ticket.priority}
                        </Badge>
                        <Badge variant="outline">{ticket.status.replace("_", " ")}</Badge>
                      </div>
                      <CardTitle className="text-lg">{ticket.title}</CardTitle>
                      <CardDescription className="mt-1">{ticket.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-6 text-sm">
                    {ticket.suggestedAction && (
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">AI Action:</span>
                        <Badge 
                          variant={ticket.suggestedAction === "AUTO_REPLY" ? "default" : "outline"}
                          className={ticket.suggestedAction === "ESCALATE" ? "border-destructive text-destructive" : ""}
                        >
                          {ticket.suggestedAction}
                        </Badge>
                      </div>
                    )}
                    {ticket.confidenceScore !== null && (
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Confidence:</span>
                        <span className="font-medium">{Math.round(ticket.confidenceScore * 100)}%</span>
                      </div>
                    )}
                    {ticket.sentimentScore !== null && (
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Sentiment:</span>
                        <span className={`font-medium ${ticket.sentimentScore > 0 ? 'text-accent' : 'text-destructive'}`}>
                          {ticket.sentimentScore > 0 ? 'Positive' : 'Negative'}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 ml-auto">
                      <span className="text-xs text-muted-foreground">
                        by {ticket.createdBy?.name || 'Unknown'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
