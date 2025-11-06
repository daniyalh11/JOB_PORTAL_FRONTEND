import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Loader2,
  MapPin,
  Building2,
  Briefcase,
  Calendar,
  ArrowRight,
  LayoutGrid,
  List as ListIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { fetchJobs, type Job } from "@/lib/jobsApi";
import { toast } from "sonner";
import { PageLoader } from "@/components/PageLoader";

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
};

const Jobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedJobType, setSelectedJobType] = useState<string>("");
  const [selectedLocation, setSelectedLocation] = useState<string>("");

  // Extract unique values for filters
  const [allJobs, setAllJobs] = useState<Job[]>([]);

  const companies = useMemo(() => {
    const unique = Array.from(new Set(allJobs.map((job) => job.company).filter(Boolean)));
    return unique.sort();
  }, [allJobs]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(allJobs.map((job) => job.category).filter(Boolean))
    );
    return unique.sort();
  }, [allJobs]);

  const jobTypes = useMemo(() => {
    const unique = Array.from(
      new Set(allJobs.map((job) => job.jobType).filter(Boolean))
    );
    return unique.sort();
  }, [allJobs]);

  const locations = useMemo(() => {
    const unique = Array.from(
      new Set(allJobs.map((job) => job.location).filter(Boolean))
    );
    return unique.sort();
  }, [allJobs]);

  const loadJobs = async (page = 1) => {
    setIsLoading(true);
    setError(null);

    try {
      const params: Record<string, string | number> = {
        page,
        limit,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      if (selectedCompany) {
        params.company = selectedCompany;
      }
      if (selectedCategory) {
        params.category = selectedCategory;
      }
      if (selectedJobType) {
        params.jobType = selectedJobType;
      }
      if (selectedLocation) {
        params.location = selectedLocation;
      }

      const response = await fetchJobs(params);
      setJobs(response.jobs);
      setTotalPages(response.totalPages);
      setTotal(response.total);
      setCurrentPage(response.page);

      // Load all jobs once for filter options (if not already loaded)
      if (allJobs.length === 0 && page === 1 && !searchQuery && !selectedCompany && !selectedCategory && !selectedJobType && !selectedLocation) {
        const allResponse = await fetchJobs({ limit: 1000 });
        setAllJobs(allResponse.jobs);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load jobs";
      setError(message);
      toast.error("Error loading jobs", {
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadJobs(1);
  }, []);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      void loadJobs(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCompany, selectedCategory, selectedJobType, selectedLocation]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      void loadJobs(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCompany("");
    setSelectedCategory("");
    setSelectedJobType("");
    setSelectedLocation("");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery || selectedCompany || selectedCategory || selectedJobType || selectedLocation;

  return (
    <div className="relative flex-1 space-y-6 bg-white p-6 md:p-8">
      <PageLoader show={isLoading && jobs.length === 0} label="Loading jobs" />
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Jobs</h1>
        <p className="text-muted-foreground">
          Browse and search through available job opportunities
        </p>
      </div>

      {/* Search and Filters */}
      <Card className="overflow-hidden border-border/50 bg-white/80 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl">
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by job title, description, or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Dropdowns */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Select
                value={selectedCompany || "all"}
                onValueChange={(value) => setSelectedCompany(value === "all" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Companies" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Companies</SelectItem>
                  {companies.map((company) => (
                    <SelectItem key={company} value={company}>
                      {company}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={selectedCategory || "all"}
                onValueChange={(value) => setSelectedCategory(value === "all" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={selectedJobType || "all"}
                onValueChange={(value) => setSelectedJobType(value === "all" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Job Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Job Types</SelectItem>
                  {jobTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={selectedLocation || "all"}
                onValueChange={(value) => setSelectedLocation(value === "all" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {locations.map((location) => (
                    <SelectItem key={location} value={location}>
                      {location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Clear Filters Button */}
            {hasActiveFilters && (
              <Button
                variant="outline"
                onClick={clearFilters}
                className="w-full sm:w-auto"
              >
                Clear All Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      {!isLoading && (
        <div className="text-sm text-muted-foreground">
          Showing {jobs.length > 0 ? (currentPage - 1) * limit + 1 : 0} -{" "}
          {Math.min(currentPage * limit, total)} of {total} jobs
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-6">
            <p className="text-destructive">{error}</p>
            <Button
              variant="outline"
              onClick={() => void loadJobs(currentPage)}
              className="mt-4"
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Jobs Grid */}
      {!isLoading && !error && (
        <>
          {jobs.length === 0 ? (
            <Card className="border-dashed border-primary/40 bg-white/80">
              <CardContent className="p-12 text-center">
                <p className="text-lg text-muted-foreground">No jobs found</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try adjusting your search or filters
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => (
                <Card
                  key={job._id}
                  className="group relative cursor-pointer overflow-hidden border-border/50 bg-white/90 transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl"
                >
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Job Title */}
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 group-hover:text-primary transition-colors">
                          {job.title}
                        </h3>
                      </div>

                      {/* Company & Location */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Building2 className="h-4 w-4" />
                          <span className="truncate">{job.company}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span className="truncate">{job.location}</span>
                        </div>
                      </div>

                      {/* Job Type & Posted Date */}
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3" />
                          {job.jobType}
                        </Badge>
                        {job.category && (
                          <Badge variant="outline">{job.category}</Badge>
                        )}
                      </div>

                      {/* Posted Date */}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>
                          Posted {formatDate(job.postedDate ?? job.createdAt)}
                        </span>
                      </div>

                      {/* Description Preview */}
                      {job.description && (
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                          {job.description}
                        </p>
                      )}

                      {/* View Details Button */}
                      <Link to={`/jobs/${job._id}`}>
                        <Button
                          variant="outline"
                          className="w-full transition-all duration-300 group-hover:scale-[1.02] group-hover:bg-primary group-hover:text-primary-foreground"
                        >
                          View Details
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1 || isLoading}
              >
                Previous
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      onClick={() => handlePageChange(pageNum)}
                      disabled={isLoading}
                      className="min-w-[40px]"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || isLoading}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Jobs;
