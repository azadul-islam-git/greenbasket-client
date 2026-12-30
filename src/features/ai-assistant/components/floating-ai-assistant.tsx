"use client";

import { useState } from "react";
import { Bot, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import AIAssistantChat from "./ai-assistant-chat";

export default function FloatingAIAssistant() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-start gap-3">
      {isOpen && (
        <div className="h-[min(650px,calc(100dvh-7rem))] w-[calc(100vw-2.5rem)] max-w-md overflow-hidden rounded-2xl shadow-xl">
          <AIAssistantChat />
        </div>
      )}

      <Button
        type="button"
        size="icon"
        onClick={() => setIsOpen((previous) => !previous)}
        className="size-14 rounded-full shadow-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
        aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
      >
        {isOpen ? <X className="size-6" /> : <Bot className="size-6" />}
      </Button>
    </div>
  );
}
