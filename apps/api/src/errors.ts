/**
 * Application-level error with an HTTP status code.
 * Caught by errorHandler middleware and converted to a JSON response.
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "AppError";
  }
}
