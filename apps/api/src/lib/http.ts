import type { ApiErrorBody, ApiSuccess, PaginationMeta } from "@gofarm/contracts";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

/** Every successful response: `{ success: true, data, meta? }`. */
export function ok<T>(res: Response, data: T, meta?: PaginationMeta, status = 200) {
  const body: ApiSuccess<T> = meta ? { success: true, data, meta } : { success: true, data };
  return res.status(status).json(body);
}

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const meta: PaginationMeta = {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
  return { data: items.slice((page - 1) * limit, page * limit), meta };
}

/** Errors become `{ success: false, error: { code, message, details? } }`. */
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  let status = 500;
  let body: ApiErrorBody = {
    success: false,
    error: { code: "INTERNAL", message: "Something went wrong" },
  };
  if (error instanceof ZodError) {
    status = 400;
    body = {
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Invalid request", details: error.issues },
    };
  } else if (error instanceof HttpError) {
    status = error.status;
    body = { success: false, error: { code: error.code, message: error.message } };
  } else {
    console.error(error);
  }
  res.status(status).json(body);
}
