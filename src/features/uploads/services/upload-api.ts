const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "Please select a valid image file.";
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return "Image size must be less than 10 MB.";
  }

  return null;
}

export async function uploadImage(file: File): Promise<string> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const validationError = validateImageFile(file);

  if (validationError) {
    throw new Error(validationError);
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_URL}/api/uploads`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || !result.success || !result.imageUrl) {
    throw new Error(result.message || "Failed to upload image.");
  }

  return result.imageUrl;
}
