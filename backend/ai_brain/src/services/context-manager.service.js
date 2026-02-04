"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextManager = void 0;
const conversation_context_model_1 = require("../models/conversation-context.model");
class ContextManager {
    constructor(sessionTimeoutMs = 30 * 60 * 1000) {
        this.sessions = new Map();
        this.sessionTimeoutMs = sessionTimeoutMs;
        this.startCleanupInterval();
    }
    createSession(sessionId) {
        const id = sessionId || this.generateSessionId();
        const context = new conversation_context_model_1.ConversationContextModel(id);
        this.sessions.set(id, context);
        return id;
    }
    getSession(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session) {
            return null;
        }
        session.lastActive = new Date();
        return session;
    }
    addTurnToSession(sessionId, turn) {
        const session = this.getSession(sessionId);
        if (!session) {
            return false;
        }
        session.addTurn(turn);
        return true;
    }
    getContext(sessionId) {
        const session = this.sessions.get(sessionId);
        return session || null;
    }
    endSession(sessionId) {
        return this.sessions.delete(sessionId);
    }
    generateSessionId() {
        return 'session_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    }
    startCleanupInterval() {
        setInterval(() => {
            this.cleanupExpiredSessions();
        }, 5 * 60 * 1000);
    }
    cleanupExpiredSessions() {
        const now = Date.now();
        for (const [sessionId, session] of this.sessions.entries()) {
            if (now - session.lastActive.getTime() > this.sessionTimeoutMs) {
                this.sessions.delete(sessionId);
            }
        }
    }
}
exports.ContextManager = ContextManager;
//# sourceMappingURL=context-manager.service.js.map