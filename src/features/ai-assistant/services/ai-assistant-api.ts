import type {
  AIChatRequest,
  AIChatResponse,
} from "@/features/ai-assistant/types/ai-assistant";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Send a message to the AI grocery assistant.
export async function sendAIChatMessage(
  data: AIChatRequest,
): Promise<AIChatResponse> {
  try {
    const response = await fetch(`${API_URL}/api/ai/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Failed to get a response from the AI assistant.",
      );
    }

    return result;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to the AI assistant. Please try again later.",
      );
    }

    throw error;
  }
}
