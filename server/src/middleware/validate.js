import AppError from "../utils/AppError.js";

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      params: req.params,
      query: req.query,
      body: req.body,
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(new AppError(400, "VALIDATION_ERROR", "Invalid request.", details));
    }

    // Keep Express request properties intact, including its read-only query getter.
    res.locals.validated = result.data;
    next();
  };
}
