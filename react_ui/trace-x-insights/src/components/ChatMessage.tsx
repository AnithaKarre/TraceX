import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";

interface ChatMessageProps {
  message: string;
  isAi: boolean;
  timestamp: string;
  userEmail?: string;
}

/**
 * ChatMessage Component
 * Displays individual chat messages with different styling for user and AI messages
 */
export const ChatMessage = ({ message, isAi, timestamp, userEmail }: ChatMessageProps) => {
  if (!isAi) {
    // User message - right aligned
    return (
      <div className="flex justify-end gap-4 p-4 animate-in slide-in-from-bottom-3 duration-500 hover:bg-muted/30 rounded-lg transition-colors">
        <div className="max-w-[70%] space-y-2">
          <div className="flex items-center justify-end gap-2">
            <span className="text-xs text-muted-foreground">{timestamp}</span>
            <span className="text-sm font-semibold text-foreground">You</span>
          </div>
          <div className="bg-gradient-to-br from-[#9333EA]/10 to-[#10B981]/10 border border-[#9333EA]/20 text-foreground rounded-xl px-4 py-3 shadow-sm">
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {message}
            </p>
          </div>
        </div>
        <Avatar className="w-9 h-9 border-2 border-primary/20 shadow-md">
          <AvatarFallback className="bg-gradient-to-br from-[#9333EA] to-[#10B981] text-white font-semibold flex items-center justify-center">
            <User className="w-5 h-5" />
          </AvatarFallback>
        </Avatar>
      </div>
    );
  }

  // AI message - left aligned
  return (
    <div className="flex gap-4 p-4 animate-in slide-in-from-bottom-3 duration-500 hover:bg-muted/30 rounded-lg transition-colors">
      <Avatar className="w-9 h-9">
        <AvatarImage src="/favicon1.png" alt="TraceX AI" />
        <AvatarFallback className="bg-gradient-to-br from-[#213047] to-[#4CAF50] text-white font-semibold">
          <span style={{ color: '#fff' }}>X</span>
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">
            <span style={{ color: '#213047' }}>Trace</span><span style={{ color: '#4CAF50' }}>X</span>
          </span>
          <span className="text-xs text-muted-foreground">{timestamp}</span>
        </div>
        <div className="bg-chat-ai/80 backdrop-blur-sm border border-border/50 rounded-xl px-4 py-3 shadow-sm">
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
};
