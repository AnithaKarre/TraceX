import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Paperclip, X } from "lucide-react";
import { toast } from "sonner";

interface ChatInputProps {
  onSendMessage: (message: string, file?: File) => void;
  disabled?: boolean;
}

/**
 * ChatInput Component
 * Handles user input with text and file upload capabilities
 * Supports PDF, DOCX, and TXT files
 */
export const ChatInput = ({ onSendMessage, disabled }: ChatInputProps) => {
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [textareaHeight, setTextareaHeight] = useState(60);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Allowed file types
  const ALLOWED_FILE_TYPES = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "text/plain",
  ];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      toast.error("Invalid file type. Please upload PDF, DOCX, or TXT files only.");
      return;
    }

    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast.error("File size exceeds 10MB limit.");
      return;
    }

    setSelectedFile(file);
    toast.success(`File "${file.name}" selected`);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSend = () => {
    if (!message.trim() && !selectedFile) return;

    onSendMessage(message.trim(), selectedFile || undefined);
    setMessage("");
    setSelectedFile(null);
    setTextareaHeight(60);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = "60px";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const scrollHeight = textarea.scrollHeight;
      const minHeight = 60;
      const maxHeight = 200;
      const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);
      textarea.style.height = `${newHeight}px`;
      setTextareaHeight(newHeight);
    }
  }, [message]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
  };

  return (
    <div className="border-t border-border bg-gradient-to-t from-background to-muted/20 backdrop-blur-sm p-4 shadow-lg">
      <div className="max-w-4xl mx-auto space-y-3">
        {/* File Preview */}
        {selectedFile && (
          <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
            <Paperclip className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-foreground flex-1 truncate">
              {selectedFile.name}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRemoveFile}
              className="h-6 w-6 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Input Area */}
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="Type your message here... (Shift + Enter for new line)"
              disabled={disabled}
              className="min-h-[60px] max-h-[200px] pr-12 resize-none overflow-y-auto"
              rows={1}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 bottom-2 h-8 w-8 p-0"
                disabled={disabled}
                asChild
              >
                <span>
                  <Paperclip className="w-4 h-4" />
                </span>
              </Button>
            </label>
          </div>

          <Button
            onClick={handleSend}
            disabled={disabled || (!message.trim() && !selectedFile)}
            className="px-6 text-white hover:scale-105 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            style={{ 
              background: 'linear-gradient(135deg, #9333EA, #10B981)',
              boxShadow: '0 4px 14px 0 rgba(147, 51, 234, 0.39)',
              height: `${textareaHeight}px`,
              minHeight: '60px'
            }}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Supported files: PDF, Word Document (.docx), Text (.txt) • Max size: 10MB
        </p>
      </div>
    </div>
  );
};
