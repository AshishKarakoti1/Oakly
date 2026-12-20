import { Router } from "express";
import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";
import { requireJsonWrite } from "../middleware/requireJsonWrite.js";
import { uploadProductImages } from "../middleware/uploadProductImages.js";
import { validate } from "../middleware/validate.js";
import * as schemas from "../validators/adminProducts.js";
import * as products from "../services/adminProducts.js";

const router = Router();

function respond(action, status = 200) {
  return async (req, res) => {
    const data = await products.run(() =>
      action(res.locals.validated)
    );

    res.status(status).json({ success: true, data });
  };
}

// Validate image upload requests
function requirePhotoWrite(req, res, next) {
  const origin = req.get("Origin");

  if (
    (origin !== undefined && origin !== env.CLIENT_ORIGIN) ||
    req.get("X-Oakly-Request") !== "1"
  ) {
    return next(
      new AppError(403, "REQUEST_REJECTED", "Request rejected.")
    );
  }

  if (!req.is("multipart/form-data")) {
    return next(
      new AppError(415, "FORM_REQUIRED", "Use multipart/form-data.")
    );
  }

  next();
}

// Get all products
router.get(
  "/",
  validate(schemas.browse),
  respond(({ query }) => products.browse(query))
);

// Get a single product
router.get(
  "/:id",
  validate(schemas.detail),
  respond(({ params }) => products.detail(params.id))
);

// Create a product
router.post(
  "/",
  requireJsonWrite,
  validate(schemas.create),
  respond(({ body }) => products.create(body), 201)
);

// Update a product
const update = respond(({ params, body }) =>
  products.update(params.id, body)
);

router.patch(
  "/:id",
  requireJsonWrite,
  validate(schemas.edit),
  update
);

// Update product visibility
router.patch(
  "/:id/visibility",
  requireJsonWrite,
  validate(schemas.visibility),
  update
);

// Upload product images
router.post(
  "/:id/images",
  requirePhotoWrite,
  validate(schemas.detail),
  uploadProductImages,

  async (req, res) => {
    const { id } = res.locals.validated.params;

    const data = await products.run(() =>
      products.addImages(id, req.files)
    );

    res.json({
      success: true,
      data,
    });
  }
);
// Delete a product image
router.delete(
  "/:id/images/:viewId",
  requireJsonWrite,
  validate(schemas.removeImage),

  respond(({ params, body }) =>
    products.removeImage(
      params.id,
      params.viewId,
      body.version
    )
  )
);

export default router;