import { useState, useEffect, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { NotificationButton } from "@/components/NotificationButton";
import { ProcessingSpinner } from "@/components/ProcessingSpinner";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { MessageSquarePlus } from "lucide-react";
import { sendChatMessage, runTraceXAnalysis, TraceXRunResponse } from "@/services/api";
import { Message } from "@/types/chat";
import { toast } from "sonner";
import { useUser } from "@/contexts/UserContext";

// localStorage key for persisting messages
const MESSAGES_STORAGE_KEY = "traceX_chat_messages";
const RESULTS_STORAGE_KEY = "traceX_latest_results";
const CONVERSATION_ID_KEY = "traceX_conversation_id";

/**
 * Main Application Page
 * Manages chat state and coordinates communication between components
 */
const Index = () => {
  const { user } = useUser();
  
  // Load messages from localStorage on mount
  const loadMessages = (): Message[] => {
    try {
      const stored = localStorage.getItem(MESSAGES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Only load if messages exist, otherwise use default welcome
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (error) {
      console.error("Error loading messages from localStorage:", error);
    }
    // Default welcome message
    return [
      {
        id: "welcome",
        content: "Hello! I'm TraceX AI, your intelligent assistant. Paste your requirement text and I'll analyze it using our multi-agent system to generate test cases and compliance checks.",
        isAi: true,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ];
  };

  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string>(() => {
    try {
      return localStorage.getItem(CONVERSATION_ID_KEY) || undefined;
    } catch {
      return undefined;
    }
  });
  const [traceXResults, setTraceXResults] = useState<TraceXRunResponse | null>(() => {
    try {
      const stored = localStorage.getItem(RESULTS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Persist messages to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages));
    } catch (error) {
      console.error("Error saving messages to localStorage:", error);
    }
  }, [messages]);

  // Persist conversation ID
  useEffect(() => {
    if (conversationId) {
      try {
        localStorage.setItem(CONVERSATION_ID_KEY, conversationId);
      } catch (error) {
        console.error("Error saving conversation ID to localStorage:", error);
      }
    }
  }, [conversationId]);

  // Persist results to localStorage
  useEffect(() => {
    if (traceXResults) {
      try {
        localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(traceXResults));
      } catch (error) {
        console.error("Error saving results to localStorage:", error);
      }
    }
  }, [traceXResults]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  /**
   * Handle starting a new chat
   */
  const handleNewChat = () => {
    // Reset to default welcome message
    const welcomeMessage: Message = {
      id: "welcome",
      content: "Hello! I'm TraceX AI, your intelligent assistant. Paste your requirement text and I'll analyze it using our multi-agent system to generate test cases and compliance checks.",
      isAi: true,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages([welcomeMessage]);
    setConversationId(undefined);
    setTraceXResults(null);
    // Clear localStorage
    try {
      localStorage.removeItem(MESSAGES_STORAGE_KEY);
      localStorage.removeItem(CONVERSATION_ID_KEY);
      localStorage.removeItem(RESULTS_STORAGE_KEY);
    } catch (error) {
      console.error("Error clearing localStorage:", error);
    }
    toast.success("New chat started");
  };

  /**
   * Handle sending a new message
   */
  const handleSendMessage = async (message: string, file?: File) => {
    if (!message && !file) return;

    // Add user message to chat
    const userMessage: Message = {
      id: `user_${Date.now()}`,
      content: message || `Uploaded file: ${file?.name}`,
      isAi: false,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      fileAttachment: file
        ? {
            id: `file_${Date.now()}`,
            name: file.name,
            type: file.type,
            size: file.size,
          }
        : undefined,
    };

    setMessages((prev) => [...prev, userMessage]);
    
    // If there's a message (requirement text), try to process it with TraceX API
    if (message && message.trim().length > 0) {
      setIsProcessing(true);
      setTraceXResults(null);
      
      try {
        // Generate session and user IDs
        const userId = user?.email || `user_${Date.now()}`;
        const sessionId = conversationId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        if (!conversationId) {
          setConversationId(sessionId);
        }

        // Call TraceX API - no toast notification, spinner handles it
        const traceXResponse = await runTraceXAnalysis({
          requirement_text: message,
          user_id: userId,
          session_id: sessionId,
          timeout_seconds: 600,
        });

        // Debug: Log the response to see what we're getting
        console.log("TraceX API Response:", traceXResponse);
        console.log("IntegrationAgent in response:", 
          traceXResponse.per_agent?.find(a => a.agent_name === "IntegrationAgent")
        );

        setTraceXResults(traceXResponse);
        
        // Display IntegrationAgent output in chat
        const integrationAgent = traceXResponse.per_agent?.find(
          (agent) => agent.agent_name === "IntegrationAgent"
        );

        if (integrationAgent && integrationAgent.outputs && integrationAgent.outputs.length > 0) {
          const output = integrationAgent.outputs[0];
          const aiMessage: Message = {
            id: `ai_${Date.now()}`,
            content: output,
            isAi: true,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          };
          setMessages((prev) => [...prev, aiMessage]);
        }
      } catch (error) {
        console.error("Error processing requirement:", error);
        console.error("Error details:", {
          message: error instanceof Error ? error.message : "Unknown",
          name: error instanceof Error ? error.name : "Unknown",
          stack: error instanceof Error ? error.stack : undefined,
        });
        
        const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
        
        // Add error message to chat with more helpful information
        let userFriendlyMessage = `❌ Error processing requirement: ${errorMessage}`;
        
        if (errorMessage.includes("Network error") || errorMessage.includes("Failed to fetch")) {
          userFriendlyMessage += `\n\nPossible solutions:\n1. Check your internet connection\n2. Verify the API endpoint is accessible\n3. The API server may need to enable CORS for your domain`;
        }
        
        const aiMessage: Message = {
          id: `ai_${Date.now()}`,
          content: userFriendlyMessage,
          isAi: true,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        
        setMessages((prev) => [...prev, aiMessage]);
      } finally {
        setIsProcessing(false);
      }
    } else {
      // For file uploads or empty messages, use the regular chat flow
      setIsLoading(true);

      try {
        // Call API to get AI response
        const response = await sendChatMessage({
          message,
          file,
          conversationId,
        });

        // Update conversation ID
        if (!conversationId) {
          setConversationId(response.conversationId);
        }

        // Add AI response to chat
        const aiMessage: Message = {
          id: `ai_${Date.now()}`,
          content: response.message,
          isAi: true,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };

        setMessages((prev) => [...prev, aiMessage]);
      } catch (error) {
        console.error("Error sending message:", error);
        toast.error("Failed to send message. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="flex h-screen w-full bg-background">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b border-border bg-gradient-to-r from-background to-muted/30 backdrop-blur-sm flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleNewChat}
              className="gap-2 hover:bg-primary/10"
            >
              <MessageSquarePlus className="w-4 h-4" />
              New Chat
            </Button>
            <div>
              <h2 className="text-lg font-semibold bg-gradient-to-r from-[#9333EA] to-[#10B981] bg-clip-text text-transparent">
                Chat
              </h2>
              <p className="text-sm text-muted-foreground">
              Upload requirements or paste text to generate test cases.
              </p>
            </div>
          </div>
          <NotificationButton />
        </header>

        {/* Chat Messages */}
        <ScrollArea className="flex-1 relative" ref={scrollAreaRef}>
          {/* Background Message */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <h2 className="text-6xl font-bold text-center px-4">
              <div style={{ opacity: 0.08 }} className="text-muted-foreground">
                ⚡ <span style={{ color: '#213047' }}>Trace</span><span style={{ color: '#4CAF50' }}>X</span> ✧<br />
                The Smart AI TestCase Generator
              </div>
            </h2>
          </div>
          
          <div className="max-w-4xl mx-auto py-6 relative z-10 space-y-4">
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg.content}
                isAi={msg.isAi}
                timestamp={msg.timestamp}
                userEmail={user?.email}
              />
            ))}
            {isLoading && (
              <div className="flex gap-4 p-4 bg-chat-ai animate-pulse">
                <div className="w-8 h-8 bg-primary rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-24" />
                  <div className="h-4 bg-muted rounded w-full" />
                  <div className="h-4 bg-muted rounded w-3/4" />
                </div>
              </div>
            )}
            {isProcessing && <ProcessingSpinner isProcessing={isProcessing} />}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Chat Input */}
        <ChatInput onSendMessage={handleSendMessage} disabled={isLoading || isProcessing} />
      </div>
    </div>
  );
};

export default Index;
