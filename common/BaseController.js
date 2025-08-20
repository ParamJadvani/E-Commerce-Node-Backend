export class BaseController {
  /**
   * Wraps a controller method with centralized error handling.
   * @param {Function} handler - Async controller function (req, res, next).
   * @param {number} [defaultStatus=500] - Default status if error has no status.
   * @returns {Function} Express middleware.
   */
  handleRequest(handler, defaultStatus = 500) {
    return async (req, res, next) => {
      try {
        await handler(req, res, next);
      } catch (err) {
        this._handleControllerError(err, res, defaultStatus);
      }
    };
  }

  /**
   * Centralized error handling for controller methods.
   * Ensures no sensitive data is leaked in production.
   */
  _handleControllerError(err, res, defaultStatus) {
    // Log full error details internally
    console.error("Controller Error:", err);

    // Prevent leaking stack traces or internal errors in production
    const isSafeError = err?.isSafe || process.env.NODE_ENV !== "production";

    const status =
      err?.status && Number.isInteger(err.status) ? err.status : defaultStatus;

    const message = isSafeError
      ? err?.message || "An unexpected error occurred."
      : "Something went wrong. Please try again later.";

    const details = isSafeError ? err?.details : undefined;

    this._sendError(res, status, message, details);
  }

  /**
   * Sends a standardized error response.
   * @param {import('express').Response} res - Express response object.
   * @param {number} status - HTTP status code.
   * @param {string} message - Error message.
   * @param {object} [details] - Optional extra error details.
   */
  _sendError(res, status, message, details = undefined) {
    const payload = {
      success: false,
      message,
      ...(details && { details }),
    };
    return res.status(status).json(payload);
  }

  /**
   * Sends a standardized success response.
   * @param {import('express').Response} res - Express response object.
   * @param {number} status - HTTP status code.
   * @param {object} [data] - Response data.
   * @param {string} [message] - Optional success message.
   */
  _sendSuccess(res, status, data = {}, message = undefined) {
    const payload = {
      success: true,
      ...(message && { message }),
      data,
    };
    return res.status(status).json(payload);
  }
}
