import multer from "multer";
import AppError from "../utils/AppError.js";

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
    fields: 0,
  },

  fileFilter(req, file, done) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return done(
        new AppError(415, "INVALID_IMAGE", "Use JPEG, PNG or WebP.")
      );
    }

    done(null, true);
  },
}).array("images", 5);

export function uploadProductImages(req, res, next) {
  upload(req, res, (error) => {
    if (error instanceof AppError) return next(error);

    if (error?.code === "LIMIT_FILE_SIZE") {
      return next(
        new AppError(
          413,
          "IMAGE_TOO_LARGE",
          "Each image must be 5 MB or smaller."
        )
      );
    }

    if (error || !req.files?.length) {
      return next(
        new AppError(
          400,
          "INVALID_UPLOAD",
          "Send 1 to 5 files under images."
        )
      );
    }

    next();
  });
}