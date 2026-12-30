import { uploadImage } from "@/features/uploads/services/upload-api";

export async function uploadProfileImage(file: File): Promise<string> {
  try {
    return await uploadImage(file);
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Failed to upload profile image.",
    );
  }
}
