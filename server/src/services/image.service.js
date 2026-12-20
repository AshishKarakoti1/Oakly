import cloudinary from "../config/cloudinary.js";
import AppError from "../utils/AppError.js";

const prefix = "oakly/products/";

// Upload an image
export async function uploadImage(file) {
  const data = file.buffer.toString("base64");

  try {
    const result = await cloudinary.uploader.upload(
      `data:${file.mimetype};base64,${data}`,
      {
        resource_type: "image",
        public_id_prefix: "oakly/products",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      }
    );

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch {
    throw new AppError(
      502,
      "UPLOAD_FAILED",
      "Could not upload the image."
    );
  }
}

// Delete an image
export async function deleteImage(publicId) {
  if (!publicId?.startsWith(prefix)) {
    throw new AppError(
      400,
      "INVALID_IMAGE_ID",
      "Invalid product image ID."
    );
  }

  try {
    const { result } = await cloudinary.uploader.destroy(publicId);

    if (!["ok", "not found"].includes(result)) {
      throw new Error();
    }
  } catch {
    throw new AppError(
      502,
      "DELETE_FAILED",
      "Could not delete the image."
    );
  }
}