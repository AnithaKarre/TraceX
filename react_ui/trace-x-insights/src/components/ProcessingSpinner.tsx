import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useState } from "react";

interface ProcessingSpinnerProps {
  isProcessing?: boolean;
}

/**
 * ProcessingSpinner Component
 * Shows a spinner with dynamic messages while processing
 */
export const ProcessingSpinner = ({ isProcessing = true }: ProcessingSpinnerProps) => {
  const [messageIndex, setMessageIndex] = useState(0);

  const messages = [
    "Agents are running...",
    "Processing requirement...",
    "Analyzing compliance...",
    "Generating test cases...",
    "Almost done...",
  ];

  useEffect(() => {
    if (!isProcessing) return;

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 3000); // Change message every 3 seconds

    return () => clearInterval(interval);
  }, [isProcessing, messages.length]);

  if (!isProcessing) return null;

  return (
    <div className="flex gap-4 p-4 animate-in slide-in-from-bottom-3 duration-500">
      <Avatar className="w-8 h-8">
        <AvatarImage src="/favicon1.png" alt="TraceX AI" />
        <AvatarFallback className="text-primary-foreground">X</AvatarFallback>
      </Avatar>

      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">
            <span style={{ color: '#213047' }}>Trace</span><span style={{ color: '#4CAF50' }}>X</span>
          </span>
        </div>
        <div className="bg-chat-ai text-foreground rounded-lg px-4 py-3 flex items-center gap-3">
          {/* Spinner */}
          <div className="relative w-6 h-6 flex-shrink-0">
            <div
              className="absolute inset-0 rounded-full animate-spin"
              style={{
                border: "3px solid transparent",
                borderTopColor: "#9333EA",
                borderRightColor: "#9333EA",
                animationDuration: "1s",
              }}
            />
            <div
              className="absolute inset-0 rounded-full animate-spin"
              style={{
                border: "3px solid transparent",
                borderBottomColor: "#4CAF50",
                borderLeftColor: "#4CAF50",
                animationDirection: "reverse",
                animationDuration: "1.5s",
              }}
            />
          </div>
          {/* Dynamic Message */}
          <span className="text-sm leading-relaxed font-medium">
            {messages[messageIndex]}
          </span>
        </div>
      </div>
    </div>
  );
};

