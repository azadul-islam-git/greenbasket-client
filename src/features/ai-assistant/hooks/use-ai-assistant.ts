import { useState } from "react";

import { sendAIChatMessage } from "@/features/ai-assistant/services/ai-assistant-api";

import type { ChatMessage } from "@/features/ai-assistant/types/ai-assistant";

export default function useAIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  async function sendMessage(message: string) {
    if (!message.trim() || isLoading) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message.trim(),
    };

    setMessages((previousMessages) => [...previousMessages, userMessage]);

    setIsLoading(true);

    try {
      const result = await sendAIChatMessage({
        message: message.trim(),
      });

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.data.response,
      };

      setMessages((previousMessages) => [
        ...previousMessages,
        assistantMessage,
      ]);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  }

  return {
    messages,
    isLoading,
    sendMessage,
  };
}
