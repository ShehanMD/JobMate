
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const validateJobImage = (file) => {
  if (!file) return "";

  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Please select a JPG, PNG, or WEBP image.";
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return "Image size must be less than 5MB.";
  }

  return "";
};

export const uploadJobImage = async (file) => {
  if (!file) return "";

  const validationError = validateJobImage(file);

  if (validationError) {
    throw new Error(validationError);
  }

  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error(
      "Cloudinary is not configured. Check your .env file."
    );
  }

  const uploadData = new FormData();

  uploadData.append("file", file);
  uploadData.append("upload_preset", UPLOAD_PRESET);

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: uploadData,
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.error?.message || "Image upload failed."
      );
    }

    if (!result.secure_url) {
      throw new Error("Cloudinary did not return an image URL.");
    }

    return result.secure_url;

  } catch (error) {
    console.error("Cloudinary upload error:", error);

    throw new Error(
      error.message || "Unable to upload job image."
    );
  }
};
