import { useState } from "react";
import { PlayCircle, Loader2, CheckCircle, XCircle, Clock } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

type ImportStatus = "success" | "failed" | "running" | "pending";

interface ImportJob {
  id: string;
  timestamp: string;
  jobsProcessed: number;
  status: ImportStatus;
  duration: string;
}

const initialJobs: ImportJob[] = [
  {
    id: "IMP-001",
    timestamp: "2025-01-15 14:30:25",
    jobsProcessed: 156,
    status: "success",
    duration: "2m 15s",
  },
  {
    id: "IMP-002",
    timestamp: "2025-01-15 12:15:10",
    jobsProcessed: 89,
    status: "success",
    duration: "1m 45s",
  },
  {
    id: "IMP-003",
    timestamp: "2025-01-15 09:20:05",
    jobsProcessed: 0,
    status: "failed",
    duration: "0m 30s",
  },
  {
    id: "IMP-004",
    timestamp: "2025-01-14 18:45:00",
    jobsProcessed: 234,
    status: "success",
    duration: "3m 20s",
  },
];

const getStatusIcon = (status: ImportStatus) => {
  switch (status) {
    case "success":
      return <CheckCircle className="h-4 w-4" />;
    case "failed":
      return <XCircle className="h-4 w-4" />;
    case "running":
      return <Loader2 className="h-4 w-4 animate-spin" />;
    case "pending":
      return <Clock className="h-4 w-4" />;
  }
};

const getStatusVariant = (status: ImportStatus) => {
  switch (status) {
    case "success":
      return "default";
    case "failed":
      return "destructive";
    case "running":
      return "secondary";
    case "pending":
      return "outline";
  }
};

const Dashboard = () => {
  const [isImporting, setIsImporting] = useState(false);
  const [jobs, setJobs] = useState<ImportJob[]>(initialJobs);

  const handleRunImport = async () => {
    setIsImporting(true);

    const newJob: ImportJob = {
      id: `IMP-${String(jobs.length + 1).padStart(3, "0")}`,
      timestamp: new Date().toLocaleString("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      jobsProcessed: 0,
      status: "running",
      duration: "0m 0s",
    };

    setJobs((prev) => [newJob, ...prev]);

    // Simulate import process
    await new Promise((resolve) => setTimeout(resolve, 3000));

    const processedJobs = Math.floor(Math.random() * 200) + 50;
    const isSuccess = Math.random() > 0.2;

    setJobs((prev) =>
      prev.map((job) =>
        job.id === newJob.id
          ? {
              ...job,
              jobsProcessed: isSuccess ? processedJobs : 0,
              status: isSuccess ? "success" : "failed",
              duration: `${Math.floor(Math.random() * 3) + 1}m ${
                Math.floor(Math.random() * 59) + 1
              }s`,
            }
          : job
      )
    );

    setIsImporting(false);

    if (isSuccess) {
      toast.success("Import completed successfully!", {
        description: `Processed ${processedJobs} jobs`,
      });
    } else {
      toast.error("Import failed", {
        description: "Please check the logs for details",
      });
    }
  };

  return (
    <div className="flex-1 space-y-6 p-8">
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
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Imports</CardDescription>
            <CardTitle className="text-3xl">{jobs.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              All time import operations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Success Rate</CardDescription>
            <CardTitle className="text-3xl">
              {Math.round(
                (jobs.filter((j) => j.status === "success").length /
                  jobs.length) *
                  100
              )}
              %
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Based on {jobs.length} imports
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Jobs Processed</CardDescription>
            <CardTitle className="text-3xl">
              {jobs.reduce((sum, job) => sum + job.jobsProcessed, 0)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Total jobs imported</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Import History</CardTitle>
          <CardDescription>
            Recent job import operations and their status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Import ID</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Jobs Processed</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Duration</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.map((job) => (
                <TableRow key={job.id} className="hover:bg-muted/50">
                  <TableCell className="font-mono font-medium">
                    {job.id}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {job.timestamp}
                  </TableCell>
                  <TableCell>{job.jobsProcessed}</TableCell>
                  <TableCell>
                    <Badge
                      variant={getStatusVariant(job.status)}
                      className="flex w-fit items-center gap-1.5"
                    >
                      {getStatusIcon(job.status)}
                      <span className="capitalize">{job.status}</span>
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {job.duration}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
