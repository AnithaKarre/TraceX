/**
 * API Service Layer
 * Handles all API communications with backend
 * Environment variables should be added to .env file when backend is ready
 */

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
// Use proxy in development, direct URL in production
const TRACEX_API_URL = import.meta.env.DEV 
  ? "/api/tracex" 
  : "https://tracex-app-rootapi-1055238536551.us-central1.run.app";
const API_TIMEOUT = 30000; // 30 seconds

export interface ChatRequest {
  message: string;
  file?: File;
  conversationId?: string;
}

export interface ChatResponse {
  message: string;
  conversationId: string;
  timestamp: string;
}

/**
 * Send a chat message to the AI
 * Currently returns mock data - replace with actual API call
 */
export const sendChatMessage = async (
  request: ChatRequest
): Promise<ChatResponse> => {
  // TODO: Replace with actual API call
  // const formData = new FormData();
  // formData.append("message", request.message);
  // if (request.file) {
  //   formData.append("file", request.file);
  // }
  // if (request.conversationId) {
  //   formData.append("conversationId", request.conversationId);
  // }

  // const response = await fetch(`${API_BASE_URL}/chat`, {
  //   method: "POST",
  //   body: formData,
  //   signal: AbortSignal.timeout(API_TIMEOUT),
  // });

  // if (!response.ok) {
  //   throw new Error(`API Error: ${response.statusText}`);
  // }

  // return response.json();

  // Mock response for development
  await new Promise((resolve) => setTimeout(resolve, 1000));

  let mockMessage = "Thank you for your message! ";
  
  if (request.file) {
    mockMessage += `I've received your file "${request.file.name}". `;
  }
  
  mockMessage += "I'm currently in demo mode. Once the backend API is connected, I'll be able to provide intelligent responses based on your queries and analyze uploaded documents.";

  return {
    message: mockMessage,
    conversationId: request.conversationId || generateConversationId(),
    timestamp: new Date().toISOString(),
  };
};

/**
 * Generate a unique conversation ID
 */
const generateConversationId = (): string => {
  return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Upload a file for processing
 * Currently returns mock data - replace with actual API call
 */
export const uploadFile = async (file: File): Promise<{ fileId: string; url: string }> => {
  // TODO: Replace with actual API call
  // const formData = new FormData();
  // formData.append("file", file);

  // const response = await fetch(`${API_BASE_URL}/upload`, {
  //   method: "POST",
  //   body: formData,
  //   signal: AbortSignal.timeout(API_TIMEOUT),
  // });

  // if (!response.ok) {
  //   throw new Error(`Upload Error: ${response.statusText}`);
  // }

  // return response.json();

  // Mock response
  await new Promise((resolve) => setTimeout(resolve, 500));
  
  return {
    fileId: `file_${Date.now()}`,
    url: URL.createObjectURL(file),
  };
};

/**
 * TraceX API Request/Response Types
 */
export interface TraceXRunRequest {
  requirement_text: string;
  user_id: string;
  session_id: string;
  timeout_seconds: number;
}

export interface AgentOutput {
  agent_name: string;
  outputs: string[];
}

export interface TraceXRunResponse {
  aggregated: string;
  per_agent: AgentOutput[];
}

/**
 * Run TraceX requirement processing
 * Calls the TraceX API endpoint to process requirements
 */
export const runTraceXAnalysis = async (
  request: TraceXRunRequest
): Promise<TraceXRunResponse> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), (request.timeout_seconds || 600) * 1000);

  try {
    const response = await fetch(`${TRACEX_API_URL}/run`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      mode: "cors",
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorText = "";
      try {
        errorText = await response.text();
      } catch (e) {
        errorText = response.statusText;
      }
      throw new Error(`TraceX API Error: ${response.status} ${response.statusText}${errorText ? ` - ${errorText}` : ""}`);
    }

    const data = await response.json();
    return data as TraceXRunResponse;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error) {
      if (error.name === "AbortError") {
        throw new Error(`Request timeout after ${request.timeout_seconds} seconds`);
      }
      // Handle network/CORS errors
      if (error.message === "Failed to fetch" || error.name === "TypeError") {
        throw new Error(`Network error: Unable to connect to TraceX API. Please check your internet connection and ensure the API endpoint is accessible. If the issue persists, it may be a CORS configuration problem.`);
      }
      throw error;
    }
    throw new Error("Unknown error occurred while calling TraceX API");
  }
};
