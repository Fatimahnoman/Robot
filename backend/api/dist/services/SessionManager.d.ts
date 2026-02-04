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
export declare class SessionManager {
    private sessions;
    private readonly sessionTimeoutMs;
    constructor(sessionTimeoutMs?: number);
    createSession(): Session;
    getSession(sessionId: string): Session | null;
    addConversationTurn(sessionId: string, turn: Omit<ConversationTurn, 'timestamp'>): boolean;
    deleteSession(sessionId: string): boolean;
    getRecentTurns(sessionId: string, limit?: number): ConversationTurn[];
    private startCleanupInterval;
    private cleanupExpiredSessions;
}
//# sourceMappingURL=SessionManager.d.ts.map