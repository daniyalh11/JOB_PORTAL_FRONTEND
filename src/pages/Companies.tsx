import { useEffect, useMemo, useState } from "react";
import { Building2, Users, Briefcase, TrendingUp, Globe2, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageLoader } from "@/components/PageLoader";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

type CompanyInsight = {
  name: string;
  industry: string;
  openRoles: number;
  newRoles: number;
  employees: number;
  locations: number;
  satisfaction: number;
  topSkills: string[];
  hiringVelocity: string;
  logoHue: string;
};

const companies: CompanyInsight[] = [
  {
    name: "TechNova Labs",
    industry: "Artificial Intelligence",
    openRoles: 18,
    newRoles: 6,
    employees: 420,
    locations: 3,
    satisfaction: 94,
    topSkills: ["Machine Learning", "Python", "MLOps"],
    hiringVelocity: "+18% MoM",
    logoHue: "from-sky-500 to-indigo-500",
  },
  {
    name: "Greenfield Systems",
    industry: "Climate Tech",
    openRoles: 12,
    newRoles: 4,
    employees: 280,
    locations: 2,
    satisfaction: 89,
    topSkills: ["IoT", "React", "Product"],
    hiringVelocity: "+11% MoM",
    logoHue: "from-emerald-500 to-lime-500",
  },
  {
    name: "Pulse Health",
    industry: "Healthcare Platform",
    openRoles: 9,
    newRoles: 2,
    employees: 310,
    locations: 4,
    satisfaction: 92,
    topSkills: ["Data Science", "UX", "Go"],
    hiringVelocity: "+7% MoM",
    logoHue: "from-rose-500 to-purple-500",
  },
  {
    name: "Orbit Commerce",
    industry: "E-commerce Infrastructure",
    openRoles: 15,
    newRoles: 5,
    employees: 650,
    locations: 5,
    satisfaction: 87,
    topSkills: ["Node.js", "TypeScript", "FinOps"],
    hiringVelocity: "+14% MoM",
    logoHue: "from-amber-500 to-red-500",
  },
];

const chartConfig: ChartConfig = {
  openRoles: {
    label: "Open Roles",
    color: "hsl(221 83% 53%)",
  },
  newRoles: {
    label: "New Roles",
    color: "hsl(142 76% 36%)",
  },
};

const Companies = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setIsLoading(false), 420);
    return () => clearTimeout(timeout);
  }, []);

  const aggregate = useMemo(() => {
    const totalOpen = companies.reduce((sum, company) => sum + company.openRoles, 0);
    const totalNew = companies.reduce((sum, company) => sum + company.newRoles, 0);
    const totalEmployees = companies.reduce((sum, company) => sum + company.employees, 0);
    const avgSatisfaction = Math.round(
      companies.reduce((sum, company) => sum + company.satisfaction, 0) / companies.length,
    );

    return { totalOpen, totalNew, totalEmployees, avgSatisfaction };
  }, []);

  const chartData = useMemo(
    () =>
      companies.map((company) => ({
        company: company.name,
        openRoles: company.openRoles,
        newRoles: company.newRoles,
      })),
    [],
  );

  return (
    <div className="relative flex-1 space-y-6 p-6 md:p-8">
      <PageLoader show={isLoading} label="Loading company insights" />
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Partner Companies</h1>
        <p className="text-muted-foreground">
          A curated snapshot of engaged employers, active roles, and hiring momentum across the network.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Open Roles",
            value: aggregate.totalOpen,
            icon: Briefcase,
            subtitle: `${aggregate.totalNew} roles added this week`,
            accent: "from-primary/20 via-primary/5 to-transparent",
          },
          {
            title: "Hiring Velocity",
            value: "+13%",
            icon: TrendingUp,
            subtitle: "Avg. month-over-month growth",
            accent: "from-emerald-400/20 via-emerald-400/10 to-transparent",
          },
          {
            title: "Team Size",
            value: `${aggregate.totalEmployees.toLocaleString()}+`,
            icon: Users,
            subtitle: "Total employees across partners",
            accent: "from-sky-400/20 via-sky-400/10 to-transparent",
          },
          {
            title: "Candidate Satisfaction",
            value: `${aggregate.avgSatisfaction}%`,
            icon: Star,
            subtitle: "Average feedback from placements",
            accent: "from-amber-400/20 via-amber-400/10 to-transparent",
          },
        ].map((card) => (
          <Card
            key={card.title}
            className="group relative overflow-hidden border-border/60 bg-white/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
          >
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${card.accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
            />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <card.icon className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.subtitle}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden border-border/60 bg-white/95 shadow-sm">
        <CardHeader>
          <CardTitle>Hiring Momentum</CardTitle>
          <CardDescription>Open versus newly created roles across partner companies</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="mx-auto h-[320px] w-full">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/80" />
              <XAxis
                dataKey="company"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              />
              <YAxis
                tickFormatter={(value) => `${value}`}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="openRoles" fill="var(--color-openRoles)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="newRoles" fill="var(--color-newRoles)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-border/60 bg-white/95 shadow-sm">
        <CardHeader>
          <CardTitle>Company Snapshot</CardTitle>
          <CardDescription>Key metrics, growth signals, and skill priorities</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {companies.map((company) => (
            <div
              key={company.name}
              className="group relative flex flex-col gap-4 rounded-xl border border-border/50 bg-gradient-to-br from-white to-muted/40 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${company.logoHue} text-white shadow-md`}
                >
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{company.name}</h3>
                  <p className="text-sm text-muted-foreground">{company.industry}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs uppercase text-muted-foreground">Open roles</p>
                  <p className="text-lg font-semibold text-foreground">{company.openRoles}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-muted-foreground">New this week</p>
                  <p className="text-lg font-semibold text-emerald-600">+{company.newRoles}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs uppercase text-muted-foreground">Hiring velocity</p>
                  <p className="text-sm font-semibold text-primary">{company.hiringVelocity}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {company.topSkills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="outline"
                    className="border-primary/30 bg-primary/10 text-xs font-medium text-primary"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>

              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {company.employees}+ team</span>
                <span className="flex items-center gap-1"><Globe2 className="h-4 w-4" /> {company.locations} hubs</span>
                <span className="flex items-center gap-1"><Star className="h-4 w-4 text-amber-500" /> {company.satisfaction}%</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default Companies;

