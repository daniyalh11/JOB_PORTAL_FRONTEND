import { useCallback, useEffect, useMemo, useState } from "react";
import { PlayCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { PageLoader } from "@/components/PageLoader";
import {
  getImportLogs,
  getImportStats,
  getQueueStats,
  startImport,
  ImportLog,
  PaginatedLogs,
  QueueStats,
  ImportStats,
} from "@/lib/importApi";

interface ImportTableRow {
  id: string;
  fileName: string;
  timestamp: string;
  total: number;
  newJobs: number;
  updatedJobs: number;
  failedJobs: number;
}

const getNumericValue = (value: number | undefined, fallback = 0) =>
  Number.isFinite(value) ? (value as number) : fallback;

const formatTimestamp = (isoString: string) => {
  if (!isoString) {
    return "--";
  }

  try {
    return new Date(isoString).toLocaleString();
  } catch (error) {
    console.error("Failed to format timestamp", error);
    return isoString;
  }
};


const Dashboard = () => {
  const [isImporting, setIsImporting] = useState(false);
  const [logs, setLogs] = useState<ImportLog[]>([]);
  const [pagination, setPagination] = useState<PaginatedLogs["pagination"] | null>(
    null
  );
  const [stats, setStats] = useState<ImportStats | null>(null);
  const [queueStats, setQueueStatsState] = useState<QueueStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [logsResponse, statsResponse, queueStatsResponse] = await Promise.all([
        getImportLogs(),
        getImportStats(),
        getQueueStats(),
      ]);

      setLogs(logsResponse.data);
      setPagination(logsResponse.pagination);
      setStats(statsResponse);
      setQueueStatsState(queueStatsResponse);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load dashboard data";
      setError(message);
      toast.error("Unable to load import data", {
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const rows: ImportTableRow[] = useMemo(
    () =>
      logs.map((log, index) => ({
        id: log._id ?? `IMP-${String(index + 1).padStart(3, "0")}`,
        fileName: log.fileName ?? "Unknown file",
        timestamp: formatTimestamp(log.timestamp),
        total: getNumericValue(log.totalFetched ?? log.newJobs + log.updatedJobs, 0),
        newJobs: getNumericValue(log.newJobs, 0),
        updatedJobs: getNumericValue(log.updatedJobs, 0),
        failedJobs: getNumericValue(log.failedJobs, 0),
      })),
    [logs]
  );

  const totalJobsProcessed = useMemo(
    () =>
      logs.reduce((sum, log) => {
        const value = log.totalFetched ?? log.newJobs + log.updatedJobs;
        return sum + (Number.isFinite(value) ? value : 0);
      }, 0),
    [logs]
  );

  const successRateDisplay = stats?.successRate ? `${stats.successRate}%` : "--";
  const totalImports = stats?.totalImports ?? 0;

  const handleRunImport = async () => {
    setIsImporting(true);

    try {
      const response = await startImport();

      if (response.message) {
        const toastFn = response.success ? toast.success : toast.error;
        toastFn(response.success ? "Import triggered" : "Import failed", {
          description: response.message,
        });
      } else {
        toast.success("Import triggered", {
          description: "The import process has started successfully.",
        });
      }

      if (response.errors?.length) {
        toast.warning("Some feeds failed", {
          description: `${response.errors.length} feed(s) failed during import. Check logs for details.`,
        });
      }

      await loadDashboardData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      toast.error("Failed to start import", {
        description: message,
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="relative flex-1 space-y-6 p-8">
      <PageLoader show={isLoading && logs.length === 0} label="Loading dashboard" />
      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor and manage your job import operations
          </p>
        </div>
        <Button
          onClick={handleRunImport}
          disabled={isImporting}
          className="bg-gradient-primary hover:opacity-90 transition-opacity"
          size="lg"
        >
          {isImporting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Importing...
            </>
          ) : (
            <>
              <PlayCircle className="mr-2 h-5 w-5" />
              Run Import Now
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="group relative overflow-hidden border-border/60 bg-background/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-primary/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <CardHeader className="pb-2">
            <CardDescription>Total Imports</CardDescription>
            <CardTitle className="text-3xl">
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : totalImports}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              All time import operations
            </p>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden border-border/60 bg-background/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-emerald-500/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <CardHeader className="pb-2">
            <CardDescription>Success Rate</CardDescription>
            <CardTitle className="text-3xl">
              {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                successRateDisplay
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Based on {logs.length} imports
            </p>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden border-border/60 bg-background/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-sky-500/10 via-transparent to-sky-500/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <CardHeader className="pb-2">
            <CardDescription>Jobs Processed</CardDescription>
            <CardTitle className="text-3xl">
              {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                totalJobsProcessed
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Total jobs imported</p>
          </CardContent>
        </Card>
      </div>

      {queueStats && (
        <Card className="border-border/60 bg-background/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
          <CardHeader className="pb-2">
            <CardDescription>Queue Overview</CardDescription>
            <CardTitle className="text-xl">Import Queue Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: "Waiting", value: queueStats.waiting },
                { label: "Active", value: queueStats.active },
                { label: "Completed", value: queueStats.completed },
                { label: "Failed", value: queueStats.failed },
                { label: "Delayed", value: queueStats.delayed },
                { label: "Total", value: queueStats.total },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border bg-muted/40 p-4 text-center"
                >
                  <p className="text-xs uppercase text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="mt-1 text-2xl font-semibold">{item.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden border-border/60 shadow-sm">
        <CardHeader className="bg-muted/40">
          <CardTitle>Import History</CardTitle>
          <CardDescription>
            Latest import activity with success metrics
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[220px]">File Name</TableHead>
                <TableHead>Import Date</TableHead>
                <TableHead className="text-center">Total</TableHead>
                <TableHead className="text-center text-emerald-600">New</TableHead>
                <TableHead className="text-center text-sky-600">Updated</TableHead>
                <TableHead className="text-center text-rose-600">Failed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="group border-b last:border-b-0 transition-colors hover:bg-muted/60">
                  <TableCell className="font-medium text-sm">
                    <div className="flex flex-col">
                      <span className="truncate">{row.fileName}</span>
                      <span className="text-xs text-muted-foreground">{row.id}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.timestamp}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-foreground">
                    {row.total}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-emerald-600">
                    {row.newJobs}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-sky-600">
                    {row.updatedJobs}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-rose-600">
                    {row.failedJobs}
                  </TableCell>
                </TableRow>
              ))}
              {!rows.length && !isLoading && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-24 text-center text-sm text-muted-foreground"
                  >
                    No import records found.
                  </TableCell>
                </TableRow>
              )}
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        {pagination && (
          <CardContent className="flex items-center justify-between border-t bg-muted/50 px-6 py-3 text-sm text-muted-foreground">
            <span>
              Showing {rows.length} of {pagination.total} imports
            </span>
            <span>Page {pagination.page} of {pagination.totalPages}</span>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;
