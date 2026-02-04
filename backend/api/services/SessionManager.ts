// backend/api/services/SessionManager.ts
import { v4 as uuidv4 } from 'uuid';

export interface Session {
  id: string;
  createdAt: Date;
  lastActive: Date;
  context: ConversationContext;
  expiresAt: Date;
}

export interface ConversationContext {
  turns: ConversationTurn[];
  metadata: Record<string, any>;
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export class SessionManager {
  private sessions: Map<string, Session> = new Map();
  private readonly sessionTimeoutMs: number;

  constructor(sessionTimeoutMs: number = 30 * 60 * 1000) { // 30 minutes default
    this.sessionTimeoutMs = sessionTimeoutMs;
    this.startCleanupInterval();
  }

  /**
   * Creates a new session
   */
  createSession(): Session {
    const sessionId = uuidv4();
    const now = new Date();

    const session: Session = {
      id: sessionId,
      createdAt: now,
      lastActive: now,
      context: {
        turns: [],
        metadata: {}
      },
      expiresAt: new Date(now.getTime() + this.sessionTimeoutMs)
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Gets a session by ID
   */
  getSession(sessionId: string): Session | null {
    const session = this.sessions.get(sessionId);

    if (!session) {
      return null;
    }

    // Check if session is expired
    if (new Date() > session.expiresAt) {
      this.deleteSession(sessionId);
      return null;
    }

    // Update last active time
    session.lastActive = new Date();
    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Updates a session's context with a new conversation turn
   */
  addConversationTurn(sessionId: string, turn: Omit<ConversationTurn, 'timestamp'>): boolean {
    const session = this.getSession(sessionId);
    if (!session) {
      return false;
    }

    const newTurn: ConversationTurn = {
      ...turn,
      timestamp: new Date()
    };

    session.context.turns.push(newTurn);

    // Maintain sliding window of max 5 turns
    if (session.context.turns.length > 5) {
      session.context.turns = session.context.turns.slice(-5);
    }

    session.lastActive = new Date();
    this.sessions.set(sessionId, session);
    return true;
  }

  /**
   * Deletes a session
   */
  deleteSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  /**
   * Gets recent conversation turns for a session
   */
  getRecentTurns(sessionId: string, limit: number = 5): ConversationTurn[] {
    const session = this.getSession(sessionId);
    if (!session) {
      return [];
    }

    return session.context.turns.slice(-limit);
  }

  /**
   * Starts a cleanup interval to remove expired sessions
   */
  private startCleanupInterval(): void {
    setInterval(() => {
      this.cleanupExpiredSessions();
    }, 5 * 60 * 1000); // Check every 5 minutes
  }

  /**
   * Removes expired sessions
   */
  private cleanupExpiredSessions(): void {
    const now = new Date();
    for (const [sessionId, session] of this.sessions.entries()) {
      if (now > session.expiresAt) {
        this.sessions.delete(sessionId);
      }
    }
  }
}