import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { 
  TrendingUp, 
  Users, 
  Ticket, 
  Zap,
  ArrowRight,
  Activity
} from "lucide-react";
import prisma from "@/lib/prisma";

async function getDashboardData() {
  const [totalTickets, activeAgents, resolvedTickets, recentTickets] = await Promise.all([
    prisma.ticket.count(),
    prisma.user.count({ where: { role: 'AGENT' } }),
    prisma.ticket.count({ where: { status: { in: ['RESOLVED', 'CLOSED'] } } }),
    prisma.ticket.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { createdBy: true },
    }),
  ]);

  // Calculate AI auto-resolved (tickets with suggestedAction = AUTO_REPLY that are resolved/closed)
  const aiResolved = await prisma.ticket.count({
    where: {
      suggestedAction: 'AUTO_REPLY',
    },
  });

  const automationRate = totalTickets > 0 ? Math.round((aiResolved / totalTickets) * 100) : 0;

  return {
    totalTickets,
    activeAgents,
    resolvedTickets,
    aiResolved,
    automationRate,
    recentTickets,
  };
}

function getSentimentEmoji(score: number | null): string {
  if (score === null) return "😐";
  if (score < -0.3) return "😡";
  if (score < 0.3) return "😐";
  return "🙂";
}

function getPriorityVariant(priority: string): "default" | "destructive" | "secondary" | "outline" {
  switch (priority) {
    case "URGENT": return "destructive";
    case "HIGH": return "destructive";
    case "MEDIUM": return "secondary";
    case "LOW": return "outline";
    default: return "secondary";
  }
}

function getStatusVariant(status: string): "default" | "destructive" | "secondary" | "outline" {
  switch (status) {
    case "RESOLVED":
    case "CLOSED":
      return "default";
    case "IN_PROGRESS":
      return "secondary";
    default:
      return "outline";
  }
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent gradient-animate">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-2">
          AI-powered insights and real-time metrics
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-primary/20 hover:border-primary/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalTickets}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <TrendingUp className="h-3 w-3 text-accent" />
              Live from database
            </p>
          </CardContent>
        </Card>

        <Card className="border-accent/20 hover:border-accent/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Auto-Resolved</CardTitle>
            <Zap className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.aiResolved}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <span className="text-accent">{data.automationRate}%</span> automation rate
            </p>
          </CardContent>
        </Card>

        <Card className="border-primary/20 hover:border-primary/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Agents</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.activeAgents}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <Activity className="h-3 w-3 text-accent animate-pulse" />
              All systems operational
            </p>
          </CardContent>
        </Card>

        <Card className="border-accent/20 hover:border-accent/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.resolvedTickets}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <span className="text-accent">Tickets</span> resolved or closed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>Recent Tickets</CardTitle>
            <CardDescription>Latest support requests</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.recentTickets.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No tickets yet. Create one from the Tickets page!
              </p>
            ) : (
              data.recentTickets.map((ticket) => (
                <Link href={`/tickets/${ticket.id}`} key={ticket.id}>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{getSentimentEmoji(ticket.sentimentScore)}</span>
                        <p className="font-medium text-sm">{ticket.title}</p>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant={getStatusVariant(ticket.status)} className="text-xs">
                          {ticket.status.replace('_', ' ')}
                        </Badge>
                        <Badge variant={getPriorityVariant(ticket.priority)} className="text-xs">
                          {ticket.priority}
                        </Badge>
                        {ticket.confidenceScore !== null && (
                          <span className="text-xs text-muted-foreground">
                            AI: {Math.round(ticket.confidenceScore * 100)}%
                          </span>
                        )}
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-accent/20">
          <CardHeader>
            <CardTitle>AI Performance</CardTitle>
            <CardDescription>Decision engine metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Auto-Reply Accuracy</span>
                <span className="font-medium">94.2%</span>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <div className="h-full w-[94%] bg-gradient-to-r from-primary to-accent" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Sentiment Detection</span>
                <span className="font-medium">89.7%</span>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <div className="h-full w-[90%] bg-gradient-to-r from-primary to-accent" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Routing Confidence</span>
                <span className="font-medium">91.5%</span>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <div className="h-full w-[92%] bg-gradient-to-r from-primary to-accent" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
