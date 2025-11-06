import { useEffect, useMemo, useState } from "react";
import { Loader2, Briefcase, Building2, Layers, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { fetchJobStatsSummary, type JobStatsSummary } from "@/lib/jobsApi";
import { toast } from "sonner";
import { Pie, PieChart, Cell } from "recharts";
import { PageLoader } from "@/components/PageLoader";

const COLORS = [
  "hsl(217.2 91.2% 59.8%)",
  "hsl(142.1 76.2% 36.3%)",
  "hsl(346.8 77.2% 49.8%)",
  "hsl(271.5 81.3% 55.8%)",
  "hsl(30.7 94.5% 58%)",
  "hsl(185.7 81.3% 51.4%)",
  "hsl(22.7 96.5% 53.9%)",
  "hsl(199.4 89.6% 48.2%)",
];

const JobStats = () => {
  const [stats, setStats] = useState<JobStatsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchJobStatsSummary();
      setStats(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load job stats";
      setError(message);
      toast.error("Failed to load job insights", {
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadStats();
  }, []);

  const jobTypeData = useMemo(() => {
    if (!stats?.jobTypes?.length) {
      return [];
    }

    return stats.jobTypes
      .filter((item) => item.count > 0)
      .map((item, index) => ({
        type: item.type,
        value: item.count,
        color: COLORS[index % COLORS.length],
      }));
  }, [stats?.jobTypes]);

  const chartConfig = useMemo(() => {
    return jobTypeData.reduce<ChartConfig>((config, item) => {
      config[item.type] = {
        label: item.type,
        color: item.color,
      };
      return config;
    }, {});
  }, [jobTypeData]);

  const statCards = [
    {
      label: "Total Jobs",
      value: stats?.totalJobs ?? 0,
      description: "Jobs currently available",
      icon: Briefcase,
    },
    {
      label: "Total Companies",
      value: stats?.totalCompanies ?? 0,
      description: "Companies posting jobs",
      icon: Building2,
    },
    {
      label: "Total Categories",
      value: stats?.totalCategories ?? 0,
      description: "Unique job categories",
      icon: Layers,
    },
  ];

  return (
    <div className="relative flex-1 space-y-6 bg-white p-6 md:p-8">
      <PageLoader show={isLoading && !stats} label="Loading insights" />
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Job Insights Overview</h1>
        <p className="text-muted-foreground">
          Understand key metrics across jobs, companies, categories, and hiring trends.
        </p>
      </div>

      {error && (
        <Card className="border-destructive/40 bg-destructive/10">
          <CardContent className="flex items-center justify-between gap-4 p-6">
            <div className="flex items-center gap-3 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              <span>{error}</span>
            </div>
            <Button variant="outline" onClick={() => void loadStats()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex h-80 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            {statCards.map((card) => (
              <Card
                key={card.label}
                className="group relative overflow-hidden border-border/60 bg-white/80 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {card.label}
                  </CardTitle>
                  <card.icon className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{card.value.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">{card.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="overflow-hidden border-border/60 bg-white/90 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl">
            <CardHeader>
              <CardTitle>Job Types Distribution</CardTitle>
              <CardDescription>Breakdown of job postings by job type</CardDescription>
            </CardHeader>
            <CardContent>
              {jobTypeData.length === 0 ? (
                <div className="flex h-72 items-center justify-center text-muted-foreground">
                  No job type data available.
                </div>
              ) : (
                <ChartContainer config={chartConfig} className="mx-auto aspect-square w-full max-w-2xl">
                  <PieChart>
                    <Pie
                      data={jobTypeData}
                      dataKey="value"
                      nameKey="type"
                      innerRadius="40%"
                      outerRadius="70%"
                      paddingAngle={4}
                      strokeWidth={0}
                    >
                      {jobTypeData.map((entry) => (
                        <Cell key={entry.type} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                  </PieChart>
                </ChartContainer>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default JobStats;

