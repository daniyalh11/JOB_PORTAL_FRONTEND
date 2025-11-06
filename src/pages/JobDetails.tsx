import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, MapPin, Building2, Briefcase, Calendar, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchJobById, type Job } from "@/lib/jobsApi";
import { toast } from "sonner";
import { PageLoader } from "@/components/PageLoader";

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
};

const JobDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("Job ID is required");
      setIsLoading(false);
      return;
    }

    const loadJob = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const jobData = await fetchJobById(id);
        setJob(jobData);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load job details";
        setError(message);
        toast.error("Error loading job", {
          description: message,
        });
      } finally {
        setIsLoading(false);
      }
    };

    void loadJob();
  }, [id]);

  if (isLoading && !job) {
    return (
      <div className="relative flex-1 bg-white p-6 md:p-8">
        <PageLoader show label="Loading job" />
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="flex-1 bg-white p-8">
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-6">
            <p className="text-destructive mb-4">{error || "Job not found"}</p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate("/jobs")}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Jobs
              </Button>
              {id && (
                <Button variant="outline" onClick={() => window.location.reload()}>
                  Retry
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative flex-1 bg-white p-6 md:p-8">
      <PageLoader show={isLoading && !job} label="Loading job" />
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Back Button */}
        <Link to="/jobs">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Jobs
          </Button>
        </Link>

        {/* Job Details Card */}
        <Card className="group relative overflow-hidden border-border/60 bg-white/90 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <CardHeader className="pb-4">
            <div className="space-y-4">
              <div>
                <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
                  {job.title}
                </CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Briefcase className="h-3 w-3" />
                    {job.jobType}
                  </Badge>
                  {job.category && (
                    <Badge variant="outline">{job.category}</Badge>
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="h-5 w-5" />
                  <span className="font-medium text-gray-700">Company:</span>
                  <span>{job.company}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-5 w-5" />
                  <span className="font-medium text-gray-700">Location:</span>
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-5 w-5" />
                  <span className="font-medium text-gray-700">Posted:</span>
                  <span>{formatDate(job.postedDate ?? job.createdAt)}</span>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Description */}
            {job.description && (
              <div>
                <h3 className="mb-3 text-lg font-semibold text-gray-900">Description</h3>
                <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                  {job.description}
                </div>
              </div>
            )}

            {/* Additional Details */}
            <div className="grid gap-4 sm:grid-cols-2">
              {job.jobType && (
                <div>
                  <h4 className="mb-1 text-sm font-semibold text-gray-900">Job Type</h4>
                  <p className="text-sm text-muted-foreground">{job.jobType}</p>
                </div>
              )}
              {job.category && (
                <div>
                  <h4 className="mb-1 text-sm font-semibold text-gray-900">Category</h4>
                  <p className="text-sm text-muted-foreground">{job.category}</p>
                </div>
              )}
              {job.location && (
                <div>
                  <h4 className="mb-1 text-sm font-semibold text-gray-900">Location</h4>
                  <p className="text-sm text-muted-foreground">{job.location}</p>
                </div>
              )}
              {job.company && (
                <div>
                  <h4 className="mb-1 text-sm font-semibold text-gray-900">Company</h4>
                  <p className="text-sm text-muted-foreground">{job.company}</p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-4 border-t">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                Apply Now
                <ExternalLink className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" size="lg" onClick={() => navigate("/jobs")}>
                View All Jobs
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default JobDetails;

