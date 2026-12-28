const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function uploadProfileImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Image size must be less than 10 MB.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_URL}/api/upload-image`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok || !result.success || !result.imageUrl) {
    throw new Error(result.message || "Failed to upload profile image.");
  }

  return result.imageUrl;
}
