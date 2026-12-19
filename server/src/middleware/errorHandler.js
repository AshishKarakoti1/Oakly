import AppError from "../utils/AppError.js";

const parserErrors = new Map([
  ["entity.parse.failed", new AppError(400, "INVALID_JSON", "Malformed JSON.")],
  ["entity.too.large", new AppError(413, "PAYLOAD_TOO_LARGE", "Request body too large.")],
  ["charset.unsupported", new AppError(415, "UNSUPPORTED_CHARSET", "Unsupported character set.")],
  ["encoding.unsupported", new AppError(415, "UNSUPPORTED_ENCODING", "Unsupported encoding.")],
]);

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let error = err instanceof AppError ? err : parserErrors.get(err.type);
  if (!error && err instanceof URIError && err.status === 400) {
    error = new AppError(400, "INVALID_PATH", "Invalid URL encoding.");
  }
  if (!error) {
    console.error("Unhandled request error:", req.method, err.name);
    error = new AppError(500, "INTERNAL_ERROR", "Something went wrong.");
  }

  const { status, code, message, details } = error;
  res.status(status).json({ success: false, error: { code, message, details } });
}
