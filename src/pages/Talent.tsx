import { useEffect, useMemo, useState } from "react";
import { Users, Sparkles, PhoneCall, PenTool } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageLoader } from "@/components/PageLoader";

type StageMetric = {
  stage: string;
  candidates: number;
  change: string;
  accent: string;
};

const stageMetrics: StageMetric[] = [
  { stage: "Sourced", candidates: 48, change: "+12%", accent: "from-sky-500 to-sky-300" },
  { stage: "Screening", candidates: 32, change: "+6%", accent: "from-primary to-indigo-400" },
  { stage: "Interviewing", candidates: 18, change: "+4%", accent: "from-amber-500 to-orange-400" },
  { stage: "Offers", candidates: 7, change: "+2%", accent: "from-emerald-500 to-lime-400" },
];

const pipelineBreakdown = [
  { label: "Technical", value: 64 },
  { label: "Product", value: 52 },
  { label: "Design", value: 41 },
  { label: "Go To Market", value: 35 },
];

const upcomingEvents = [
  {
    title: "Panel interview - Principal Engineer",
    time: "Tomorrow • 11:30 AM",
    interviewer: "TechNova Labs",
    type: "Virtual",
    icon: PenTool,
  },
  {
    title: "Hiring manager sync - Product Lead",
    time: "Thu, 1:00 PM",
    interviewer: "Pulse Health",
    type: "In-person",
    icon: Users,
  },
  {
    title: "Offer negotiation - Data Scientist",
    time: "Fri, 4:00 PM",
    interviewer: "Orbit Commerce",
    type: "Virtual",
    icon: PhoneCall,
  },
];

const Talent = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setIsLoading(false), 460);
    return () => clearTimeout(timeout);
  }, []);

  const totalCandidates = useMemo(
    () => stageMetrics.reduce((sum, stage) => sum + stage.candidates, 0),
    [],
  );

  const conversion = useMemo(() => Math.round((stageMetrics.at(-1)?.candidates ?? 0) / totalCandidates * 100), [totalCandidates]);

  return (
    <div className="relative flex-1 space-y-6 p-6 md:p-8">
      <PageLoader show={isLoading} label="Loading talent pipeline" />
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Talent Pipeline</h1>
        <p className="text-muted-foreground">
          Monitor candidate health, upcoming conversations, and overall funnel performance across active searches.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stageMetrics.map((stage) => (
          <Card
            key={stage.stage}
            className="group relative overflow-hidden border-border/60 bg-white/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
          >
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${stage.accent}/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
            />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stage.stage}
              </CardTitle>
              <Sparkles className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-3xl font-bold">{stage.candidates}</div>
              <p className="text-xs font-semibold text-emerald-600">{stage.change} this week</p>
              <Progress value={(stage.candidates / totalCandidates) * 100} className="h-2" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 overflow-hidden border-border/60 bg-white/95 shadow-sm">
          <CardHeader>
            <CardTitle>Candidate Journey</CardTitle>
            <CardDescription>Lead indicators for each active funnel stage</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {pipelineBreakdown.map((segment) => (
              <div
                key={segment.label}
                className="group relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-white to-muted/40 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground">{segment.label}</p>
                    <p className="text-3xl font-bold text-foreground">{segment.value}</p>
                  </div>
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {Math.round((segment.value / totalCandidates) * 100)}% of current pipeline
                </p>
                <Progress value={(segment.value / totalCandidates) * 100} className="mt-4 h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/60 bg-white/95 shadow-sm">
          <CardHeader>
            <CardTitle>Upcoming Touchpoints</CardTitle>
            <CardDescription>Next conversations and offer milestones</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingEvents.map((event) => (
              <div
                key={event.title}
                className="group flex gap-3 rounded-xl border border-border/50 bg-muted/30 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-primary/5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <event.icon className="h-5 w-5" />
                </div>
                <div className="space-y-1 text-sm">
                  <p className="font-semibold text-foreground">{event.title}</p>
                  <p className="text-xs text-muted-foreground">{event.time}</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {event.interviewer}
                    </Badge>
                    <Badge variant="outline" className="text-xs capitalize">
                      {event.type}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden border-border/60 bg-white/95 shadow-sm">
        <CardHeader>
          <CardTitle>Conversion Outlook</CardTitle>
          <CardDescription>Forecasted offer-to-hire performance for active roles</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-2 rounded-xl border border-border/50 bg-gradient-to-br from-white to-muted/40 p-6 shadow-sm">
            <span className="text-xs uppercase text-muted-foreground">Average cycle time</span>
            <span className="text-3xl font-bold text-foreground">24 days</span>
            <span className="text-xs font-semibold text-emerald-600">2 days faster WoW</span>
          </div>
          <div className="flex flex-col gap-2 rounded-xl border border-border/50 bg-gradient-to-br from-white to-muted/40 p-6 shadow-sm">
            <span className="text-xs uppercase text-muted-foreground">Offer conversion</span>
            <span className="text-3xl font-bold text-foreground">{conversion}%</span>
            <span className="text-xs font-semibold text-primary">↑ strong fit ratio</span>
          </div>
          <div className="flex flex-col gap-2 rounded-xl border border-border/50 bg-gradient-to-br from-white to-muted/40 p-6 shadow-sm">
            <span className="text-xs uppercase text-muted-foreground">Next hiring wave</span>
            <span className="text-3xl font-bold text-foreground">Q3</span>
            <span className="text-xs font-semibold text-amber-500">Product & data heavy cohort</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Talent;

