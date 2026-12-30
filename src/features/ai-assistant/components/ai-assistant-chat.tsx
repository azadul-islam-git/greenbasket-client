"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Bot, Sparkles } from "lucide-react";

import useAIAssistant from "@/features/ai-assistant/hooks/use-ai-assistant";
import ChatMessageItem from "./chat-message";
import ChatInput from "./chat-input";

export default function AIAssistantChat() {
  const { messages, isLoading, sendMessage } = useAIAssistant();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  async function handleSendMessage(message: string) {
    try {
      await sendMessage(message);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Bot className="size-6" />
        </div>

        <div>
          <h2 className="font-semibold text-foreground">
            GreenBasket AI Assistant
          </h2>

          <p className="text-xs text-muted-foreground">
            Your personal grocery shopping assistant
          </p>
        </div>

        <div className="ml-auto flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="size-3.5" />
          AI Powered
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Bot className="size-8" />
            </div>

            <h3 className="text-lg font-semibold">
              Hello! How can I help you?
            </h3>

            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Ask me about groceries, meal planning, shopping lists, or products
              available on GreenBasket.
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessageItem key={message.id} message={message} />
          ))
        )}

        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Bot className="size-5" />
            </div>

            <div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm text-muted-foreground">
              Thinking...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border p-4">
        <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
        <p className="mt-2 text-center text-xs text-muted-foreground">
          GreenBasket AI can make mistakes. Please verify product details before
          ordering.
        </p>
      </div>
    </div>
  );
}
