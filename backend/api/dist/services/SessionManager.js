"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionManager = void 0;
const uuid_1 = require("uuid");
class SessionManager {
    constructor(sessionTimeoutMs = 30 * 60 * 1000) {
        this.sessions = new Map();
        this.sessionTimeoutMs = sessionTimeoutMs;
        this.startCleanupInterval();
    }
    createSession() {
        const sessionId = (0, uuid_1.v4)();
        const now = new Date();
        const session = {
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
    getSession(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session) {
            return null;
        }
        if (new Date() > session.expiresAt) {
            this.deleteSession(sessionId);
            return null;
        }
        session.lastActive = new Date();
        this.sessions.set(sessionId, session);
        return session;
    }
    addConversationTurn(sessionId, turn) {
        const session = this.getSession(sessionId);
        if (!session) {
            return false;
        }
        const newTurn = {
            ...turn,
            timestamp: new Date()
        };
        session.context.turns.push(newTurn);
        if (session.context.turns.length > 5) {
            session.context.turns = session.context.turns.slice(-5);
        }
        session.lastActive = new Date();
        this.sessions.set(sessionId, session);
        return true;
    }
    deleteSession(sessionId) {
        return this.sessions.delete(sessionId);
    }
    getRecentTurns(sessionId, limit = 5) {
        const session = this.getSession(sessionId);
        if (!session) {
            return [];
        }
        return session.context.turns.slice(-limit);
    }
    startCleanupInterval() {
        setInterval(() => {
            this.cleanupExpiredSessions();
        }, 5 * 60 * 1000);
    }
    cleanupExpiredSessions() {
        const now = new Date();
        for (const [sessionId, session] of this.sessions.entries()) {
            if (now > session.expiresAt) {
                this.sessions.delete(sessionId);
            }
        }
    }
}
exports.SessionManager = SessionManager;
//# sourceMappingURL=SessionManager.js.map