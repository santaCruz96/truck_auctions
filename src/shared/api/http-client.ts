import type { ProblemDetail, ValidationProblem } from "./types";
import { API_BASE_URL } from "../config/api";

export type ApiProblem = ProblemDetail | ValidationProblem;

export function isValidationProblem(
  problem: ApiProblem | undefined,
): problem is ValidationProblem {
  return problem?.code === "validation_failed";
}

export class ApiError extends Error {
  readonly status: number;
  readonly problem?: ApiProblem;

  constructor(status: number, problem?: ApiProblem, message?: string) {
    super(message ?? problem?.message ?? `Ошибка запроса (${status})`);
    this.name = "ApiError";
    this.status = status;
    this.problem = problem;
  }
}

interface RequestOptions {
  method: string;
  body?: unknown;
  params?: Record<string, string | number | boolean | null | undefined>;
}

function buildQuery(
  params: Record<string, string | number | boolean | null | undefined>,
): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined) return;
    searchParams.set(key, String(value));
  });
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export async function apiRequest<T>(path: string, options: RequestOptions): Promise<T> {
  const url = `${API_BASE_URL}${path}${buildQuery(options.params ?? {})}`;
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, application/problem+json",
  };

  const response = await fetch(url, {
    method: options.method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload: unknown = contentType.includes("json")
    ? await response.json().catch(() => undefined)
    : undefined;

  if (!response.ok) {
    throw new ApiError(response.status, payload as ApiProblem | undefined);
  }

  return payload as T;
}

export const http = {
  get: <T>(path: string, params?: RequestOptions["params"]) =>
    apiRequest<T>(path, { method: "GET", params }),
  post: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, { method: "POST", body }),
};
