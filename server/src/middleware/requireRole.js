import AppError from "../utils/AppError.js";

// Use after requireAuth, which loads the current role from MongoDB.
export function requireRole(...roles) {
  return (req, res, next) => {
    const user = res.locals.user;
    if (!user) return next(new AppError(401, "UNAUTHENTICATED", "Please sign in."));
    if (!roles.includes(user.role)) {
      return next(new AppError(403, "FORBIDDEN", "You do not have permission to do that."));
    }
    return next();
  };
}

