/**
 * Custom error class that attaches an HTTP status code so controllers can
 * delegate error formatting to the centralized errorHandler middleware.
 */
export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}
