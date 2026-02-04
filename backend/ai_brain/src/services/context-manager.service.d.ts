import { ConversationContext, ConversationTurn } from '../interfaces/ai-brain.interface';
import { ConversationContextModel } from '../models/conversation-context.model';
export declare class ContextManager {
    private sessions;
    private readonly sessionTimeoutMs;
    constructor(sessionTimeoutMs?: number);
    createSession(sessionId?: string): string;
    getSession(sessionId: string): ConversationContextModel | null;
    addTurnToSession(sessionId: string, turn: Omit<ConversationTurn, 'timestamp'>): boolean;
    getContext(sessionId: string): ConversationContext | null;
    endSession(sessionId: string): boolean;
    private generateSessionId;
    private startCleanupInterval;
    private cleanupExpiredSessions;
}
//# sourceMappingURL=context-manager.service.d.ts.map