const JOBS_API_BASE_URL = "https://job-portal-backend-tsdd.onrender.com";

interface ApiResponse<T> {
  success?: boolean;
  data?: T;
  message?: string;
  [key: string]: unknown;
}

interface JobsResponse {
  jobs: Job[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface JobStatsSummary {
  totalJobs: number;
  totalCompanies: number;
  totalCategories: number;
  jobTypes: Array<{ type: string; count: number }>;
  [key: string]: unknown;
}

export interface Job {
  _id: string;
  title: string;
  company: string;
  location: string;
  jobType: string;
  category?: string;
  description?: string;
  postedDate?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

interface FetchJobsParams {
  page?: number;
  limit?: number;
  search?: string;
  company?: string;
  category?: string;
  jobType?: string;
  location?: string;
}

const buildQueryString = (params: FetchJobsParams): string => {
  const queryParams = new URLSearchParams();

  if (params.page) queryParams.append("page", params.page.toString());
  if (params.limit) queryParams.append("limit", params.limit.toString());
  if (params.search) queryParams.append("search", params.search);
  if (params.company) queryParams.append("company", params.company);
  if (params.category) queryParams.append("category", params.category);
  if (params.jobType) queryParams.append("jobType", params.jobType);
  if (params.location) queryParams.append("location", params.location);

  return queryParams.toString();
};

const normalizeJob = (job: Record<string, unknown>): Job => {
  const jobType =
    typeof job.jobType === "string"
      ? job.jobType
      : typeof job.type === "string"
        ? job.type
        : "Unknown";

  const postedDate =
    typeof job.postedDate === "string"
      ? job.postedDate
      : typeof job.postedAt === "string"
        ? job.postedAt
        : typeof job.createdAt === "string"
          ? job.createdAt
          : undefined;

  const fallbackId =
    (job._id as string) ??
    (job.id as string) ??
    `job-${Math.random().toString(36).slice(2)}-${Date.now()}`;

  return {
    _id: fallbackId,
    title: (job.title as string) ?? "Untitled Job",
    company: (job.company as string) ?? (job.companyName as string) ?? "Unknown Company",
    location: (job.location as string) ?? "Remote",
    jobType,
    category: typeof job.category === "string" ? job.category : undefined,
    description: typeof job.description === "string" ? job.description : undefined,
    postedDate,
    createdAt: typeof job.createdAt === "string" ? job.createdAt : undefined,
    updatedAt: typeof job.updatedAt === "string" ? job.updatedAt : undefined,
  };
};

const normalizeJobsResponse = (
  raw: ApiResponse<Record<string, unknown>[]> | Record<string, unknown>[] | Record<string, unknown>,
  params: FetchJobsParams,
): JobsResponse => {
  if (Array.isArray(raw)) {
    const jobs = raw.map((job) => normalizeJob(job));

    return {
      jobs,
      total: jobs.length,
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      totalPages: Math.max(1, Math.ceil(jobs.length / (params.limit ?? 20))),
    };
  }

  if ("data" in raw && Array.isArray(raw.data)) {
    const jobs = raw.data.map((job) => normalizeJob(job as Record<string, unknown>));
    const paginationRaw =
      "pagination" in raw && raw.pagination && typeof raw.pagination === "object"
        ? (raw.pagination as Record<string, unknown>)
        : undefined;

    const total = typeof paginationRaw?.total === "number" ? paginationRaw.total : jobs.length;
    const page = typeof paginationRaw?.page === "number" ? paginationRaw.page : params.page ?? 1;
    const limit =
      typeof paginationRaw?.limit === "number" ? paginationRaw.limit : params.limit ?? 20;
    const totalPages =
      typeof paginationRaw?.totalPages === "number"
        ? paginationRaw.totalPages
        : Math.max(1, Math.ceil(total / limit));

    return {
      jobs,
      total,
      page,
      limit,
      totalPages,
    };
  }

  if ("jobs" in raw && Array.isArray(raw.jobs)) {
    const jobs = (raw.jobs as Record<string, unknown>[]).map((job) => normalizeJob(job));
    const total = typeof raw.total === "number" ? raw.total : jobs.length;
    const page = typeof raw.page === "number" ? raw.page : params.page ?? 1;
    const limit = typeof raw.limit === "number" ? raw.limit : params.limit ?? 20;
    const totalPages =
      typeof raw.totalPages === "number"
        ? raw.totalPages
        : Math.max(1, Math.ceil(total / limit));

    return {
      jobs,
      total,
      page,
      limit,
      totalPages,
    };
  }

  throw new Error("Unexpected API response format");
};

export const fetchJobs = async (
  params: FetchJobsParams = {},
): Promise<JobsResponse> => {
  const queryString = buildQueryString(params);
  const url = `${JOBS_API_BASE_URL}/api/jobs${queryString ? `?${queryString}` : ""}`;

  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch jobs: ${response.statusText}`);
    }

    const data = (await response.json()) as ApiResponse<Job[]> | Job[] | Record<string, unknown>;

    return normalizeJobsResponse(data, params);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to fetch jobs");
  }
};

export const fetchJobById = async (id: string): Promise<Job> => {
  const url = `${JOBS_API_BASE_URL}/api/jobs/${id}`;

  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch job: ${response.statusText}`);
    }

    const data = (await response.json()) as ApiResponse<Record<string, unknown>> | Record<string, unknown>;

    if ("data" in data && data.data) {
      return normalizeJob(data.data as Record<string, unknown>);
    }

    return normalizeJob(data as Record<string, unknown>);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to fetch job");
  }
};

export const fetchJobStatsSummary = async (): Promise<JobStatsSummary> => {
  const url = `${JOBS_API_BASE_URL}/api/jobs/stats/summary`;

  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch job stats: ${response.statusText}`);
    }

    const payload = (await response.json()) as ApiResponse<Record<string, unknown>> | Record<string, unknown>;

    const data = "data" in payload && payload.data ? payload.data : payload;

    if (!data || typeof data !== "object") {
      throw new Error("Unexpected API response format for job stats");
    }

    const totalJobs = Number((data as Record<string, unknown>).totalJobs ?? 0);
    const totalCompanies = Number((data as Record<string, unknown>).totalCompanies ?? 0);
    const totalCategories = Number((data as Record<string, unknown>).totalCategories ?? 0);

    let jobTypes: Array<{ type: string; count: number }> = [];

    const rawJobTypes = (data as Record<string, unknown>).jobTypes;

    if (Array.isArray(rawJobTypes)) {
      jobTypes = rawJobTypes
        .map((item) => {
          if (!item || typeof item !== "object") {
            return null;
          }

          const type =
            typeof item.type === "string"
              ? item.type
              : typeof item._id === "string"
                ? item._id
                : "Unknown";

          const count = Number((item as Record<string, unknown>).count ?? 0);

          return { type, count };
        })
        .filter((item): item is { type: string; count: number } => item !== null && item.count > 0);
    } else if (rawJobTypes && typeof rawJobTypes === "object") {
      jobTypes = Object.entries(rawJobTypes).map(([type, count]) => ({
        type,
        count: Number(count ?? 0),
      }));
    }

    return {
      totalJobs,
      totalCompanies,
      totalCategories,
      jobTypes,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Failed to fetch job stats summary");
  }
};

