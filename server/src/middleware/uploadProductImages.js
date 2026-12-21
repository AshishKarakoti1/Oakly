import multer from "multer";
import AppError from "../utils/AppError.js";

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 1, fieldSize: 2048,
  },

  fileFilter(req, file, done) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return done(
        new AppError(415, "INVALID_IMAGE", "Use JPEG, PNG or WebP.")
      );
    }

    done(null, true);
  },
}).single("image");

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

    if (error || !req.file) {
      return next(
        new AppError(
          400,
          "INVALID_UPLOAD",
          "Choose one photo under image."
        )
      );
    }

    next();
  });
}