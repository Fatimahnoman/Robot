// src/models/conversation-context.model.ts
import { ConversationContext, ConversationTurn } from '../interfaces/ai-brain.interface';

export class ConversationContextModel implements ConversationContext {
  sessionId: string;
  createdAt: Date;
  lastActive: Date;
  turns: ConversationTurn[];
  metadata: Record<string, any>;

  constructor(sessionId: string) {
    this.sessionId = sessionId;
    this.createdAt = new Date();
    this.lastActive = new Date();
    this.turns = [];
    this.metadata = {};
  }

  addTurn(turn: Omit<ConversationTurn, 'timestamp'>): void {
    const newTurn: ConversationTurn = {
      ...turn,
      timestamp: new Date()
    };

    this.turns.push(newTurn);
    this.lastActive = new Date();

    // Maintain sliding window of max 5 turns
    if (this.turns.length > 5) {
      this.turns = this.turns.slice(-5);
    }
  }

  getRecentTurns(limit: number = 5): ConversationTurn[] {
    return this.turns.slice(-limit);
  }
}