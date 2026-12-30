export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

export interface AIChatRequest {
  message: string;
}

export interface AIChatResponse {
  success: boolean;
  message: string;
  data: {
    response: string;
  };
}
