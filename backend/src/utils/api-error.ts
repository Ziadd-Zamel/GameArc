export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly details?: unknown,
    /** Seconds until the caller may try again; sent as Retry-After (429 only) */
    public readonly retryAfter?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static badRequest(message = 'Bad request', details?: unknown) {
    return new ApiError(400, message, details);
  }
  static unauthorized(message = 'Unauthorized') {
    return new ApiError(401, message);
  }
  static forbidden(message = 'Forbidden') {
    return new ApiError(403, message);
  }
  static notFound(message = 'Not found') {
    return new ApiError(404, message);
  }
  static conflict(message = 'Conflict', details?: unknown) {
    return new ApiError(409, message, details);
  }
  /** A per-account or per-email limit: the store shows the real wait instead of a generic one */
  static tooMany(message: string, retryAfterMs: number) {
    return new ApiError(429, message, undefined, Math.max(1, Math.ceil(retryAfterMs / 1000)));
  }
}
