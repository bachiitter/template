export type ErrorCode =
  | "bad_request"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "validation_error"
  | "rate_limited"
  | "internal_error"
  | "service_unavailable";

export interface ErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorBody {
  code: ErrorCode;
  message: string;
}

export interface ErrorResponse {
  error: ApiErrorBody;
}

export const HTTP_STATUS: Record<ErrorCode, number> = {
  bad_request: 400,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  validation_error: 422,
  rate_limited: 429,
  internal_error: 500,
  service_unavailable: 503,
};

export class ApiError extends Error {
  readonly error: ApiErrorBody;
  readonly status: number;

  constructor(body: ApiErrorBody) {
    super(body.message);
    this.error = body;
    this.status = HTTP_STATUS[body.code];
  }
}
