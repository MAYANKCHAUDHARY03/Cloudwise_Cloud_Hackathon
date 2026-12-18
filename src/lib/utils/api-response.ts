import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export interface ApiValidationIssue {
  field: string;
  message: string;
}

export interface ApiErrorBody {
  error: string;
  issues?: ApiValidationIssue[];
}

export function ok<T>(data: T, status = 200): NextResponse<T> {
  return NextResponse.json(data, { status });
}

export function created<T>(data: T): NextResponse<T> {
  return NextResponse.json(data, { status: 201 });
}

export function badRequest(
  message: string,
  zodError?: ZodError
): NextResponse<ApiErrorBody> {
  const issues = zodError?.issues.map((issue) => ({
    field: issue.path.join(".") || "body",
    message: issue.message,
  }));

  return NextResponse.json(
    issues && issues.length > 0 ? { error: message, issues } : { error: message },
    { status: 400 }
  );
}

export function notFound(message = "Resource not found"): NextResponse<ApiErrorBody> {
  return NextResponse.json({ error: message }, { status: 404 });
}

export function serviceUnavailable(
  message = "Database service is not configured yet"
): NextResponse<ApiErrorBody> {
  return NextResponse.json({ error: message }, { status: 503 });
}

export function notImplemented(
  message = "Feature not implemented yet"
): NextResponse<ApiErrorBody> {
  return NextResponse.json({ error: message }, { status: 501 });
}

export function serverError(
  message = "Internal server error"
): NextResponse<ApiErrorBody> {
  return NextResponse.json({ error: message }, { status: 500 });
}
