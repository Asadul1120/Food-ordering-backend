
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.ts";

interface HttpError extends Error {
  statusCode?: number;
}

export function globalErrorHandler(
  error: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  let statusCode = 500;
  let message = "Internal server error";

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  } else {
    statusCode = error.statusCode ?? 500;

    // Only expose expected client errors (4xx).
    // Never expose unexpected server errors (5xx).
    if (statusCode >= 400 && statusCode < 500) {
      message = error.message || "Request failed";
    }
  }

  // Log unexpected server errors for debugging.
  if (statusCode >= 500) {
    console.error("Internal Server Error:", error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && {
      stack: error.stack,
    }),
  });
}
