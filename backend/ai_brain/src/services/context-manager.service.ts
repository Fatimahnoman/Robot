// src/services/context-manager.service.ts
import { ConversationContext, ConversationTurn } from '../interfaces/ai-brain.interface';
import { ConversationContextModel } from '../models/conversation-context.model';

export class ContextManager {
  private sessions: Map<string, ConversationContextModel>;
  private readonly sessionTimeoutMs: number;

  constructor(sessionTimeoutMs: number = 30 * 60 * 1000) { // 30 minutes default
    this.sessions = new Map();
    this.sessionTimeoutMs = sessionTimeoutMs;
    this.startCleanupInterval();
  }

  /**
   * Creates a new session with the given ID or generates one if not provided
   */
  createSession(sessionId?: string): string {
    const id = sessionId || this.generateSessionId();
    const context = new ConversationContextModel(id);
    this.sessions.set(id, context);
    return id;
  }

  /**
   * Retrieves a session by ID
   */
  getSession(sessionId: string): ConversationContextModel | null {
    const session = this.sessions.get(sessionId);

    if (!session) {
      return null;
    }

    // Update last active time
    session.lastActive = new Date();
    return session;
  }

  /**
   * Adds a turn to the specified session
   */
  addTurnToSession(sessionId: string, turn: Omit<ConversationTurn, 'timestamp'>): boolean {
    const session = this.getSession(sessionId);
    if (!session) {
      return false;
    }

    session.addTurn(turn);
    return true;
  }

  /**
   * Gets the conversation context for a session
   */
  getContext(sessionId: string): ConversationContext | null {
    const session = this.sessions.get(sessionId);
    return session || null;
  }

  /**
   * Ends and removes a session
   */
  endSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  /**
   * Generates a unique session ID
   */
  private generateSessionId(): string {
    return 'session_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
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
   * Removes expired sessions based on timeout
   */
  private cleanupExpiredSessions(): void {
    const now = Date.now();
    for (const [sessionId, session] of this.sessions.entries()) {
      if (now - session.lastActive.getTime() > this.sessionTimeoutMs) {
        this.sessions.delete(sessionId);
      }
    }
  }
}