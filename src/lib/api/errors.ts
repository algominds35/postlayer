import { NextResponse } from "next/server";

export type ApiErrorBody = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export function apiError(
  status: number,
  code: string,
  message: string,
  details?: unknown,
) {
  const body: ApiErrorBody = {
    success: false,
    error: { code, message, ...(details !== undefined ? { details } : {}) },
  };
  return NextResponse.json(body, { status });
}

export function apiOk<T extends Record<string, unknown>>(
  data: T,
  init?: { status?: number; headers?: HeadersInit },
) {
  return NextResponse.json(
    { success: true, ...data },
    { status: init?.status ?? 200, headers: init?.headers },
  );
}

export class ApiHttpError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
