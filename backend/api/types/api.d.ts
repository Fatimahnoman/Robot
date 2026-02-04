// backend/api/types/api.d.ts
import { SessionManager } from '../services/SessionManager';

declare global {
  namespace Express {
    export interface Application {
      locals: {
        sessionManager: SessionManager;
      };
    }
  }
}

export interface ListenRequestBody {
  input?: string;
  text?: string;
  sessionId?: string;
}

export interface RespondRequestBody {
  input: string;
  sessionId: string;
  context?: {
    preserveHistory?: boolean;
  };
}

export interface SpeakRequestBody {
  text: string;
  voiceId?: string;
  speed?: number;
  pitch?: number;
  sessionId?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface SessionInfo {
  id: string;
  createdAt: Date;
  lastActive: Date;
  context: {
    turns: Array<{
      role: 'user' | 'assistant';
      content: string;
      timestamp: Date;
    }>;
    metadata: Record<string, any>;
  };
}