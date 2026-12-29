const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function uploadProfileImage(file: File): Promise<string> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_URL}/api/uploads`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok || !result.success || !result.imageUrl) {
    throw new Error(result.message || "Failed to upload profile image.");
  }

  return result.imageUrl;
}
