const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: unknown;
}

const buildUrl = (path: string) => {
  if (!BASE_URL) {
    throw new Error("VITE_API_BASE_URL is not configured");
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(buildUrl(path), {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  const payload = (await response.json()) as ApiResponse<T>;

  if (!response.ok || payload.success === false) {
    const errorMessage =
      (payload.message as string | undefined) ??
      response.statusText ??
      "Unknown API error";

    throw new Error(errorMessage);
  }

  if (payload.data === undefined) {
    throw new Error("API response missing data property");
  }

  return payload.data;
}

export interface ImportLog {
  _id: string;
  fileName: string;
  timestamp: string;
  totalFetched: number;
  newJobs: number;
  updatedJobs: number;
  failedJobs: number;
  failedReasons: string[];
  duration: number;
  status: string;
}

export interface PaginatedLogs {
  data: ImportLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ImportStats {
  totalImports: number;
  recentImports: number;
  successRate: string;
  lastImport?: ImportLog;
}

export interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  total: number;
}

export interface StartImportResponse {
  success: boolean;
  message?: string;
  importLogId?: string;
  errors?: Array<{ url: string; error: string }>;
}

export const getImportLogs = async (page = 1, limit = 20): Promise<PaginatedLogs> => {
  const response = await fetch(
    buildUrl(`/api/import/logs?page=${page}&limit=${limit}`),
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const payload = (await response.json()) as ApiResponse<ImportLog[]> & {
    pagination?: PaginatedLogs["pagination"];
  };

  if (!response.ok || payload.success === false) {
    const message =
      (payload.message as string | undefined) ??
      response.statusText ??
      "Failed to fetch import logs";

    throw new Error(message);
  }

  const data = payload.data ?? [];
  const pagination = payload.pagination ?? {
    page,
    limit,
    total: data.length,
    totalPages: 1,
  };

  return { data, pagination };
};

export const getImportStats = () =>
  apiFetch<ImportStats>("/api/import/stats");

export const getQueueStats = () =>
  apiFetch<QueueStats>("/api/import/queue-stats");

export const startImport = async () => {
  const response = await fetch(buildUrl("/api/import/start"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const payload = (await response.json()) as StartImportResponse;

  if (!response.ok || payload.success === false) {
    const message = payload.message ?? response.statusText ?? "Import failed";
    throw new Error(message);
  }

  return payload;
};


