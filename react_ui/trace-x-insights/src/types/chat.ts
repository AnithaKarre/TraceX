/**
 * Type definitions for chat-related data structures
 */

export interface Message {
  id: string;
  content: string;
  isAi: boolean;
  timestamp: string;
  fileAttachment?: FileAttachment;
}

export interface FileAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}
