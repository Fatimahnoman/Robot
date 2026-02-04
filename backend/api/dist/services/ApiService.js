"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiService = void 0;
const AIBrainAdapter_1 = require("./AIBrainAdapter");
const VoicePipelineAdapter_1 = require("./VoicePipelineAdapter");
class ApiService {
    constructor(sessionManager, aiBrainConfig, voiceConfig) {
        this.sessionManager = sessionManager;
        this.aiBrainAdapter = new AIBrainAdapter_1.AIBrainAdapter(aiBrainConfig);
        this.voicePipelineAdapter = new VoicePipelineAdapter_1.VoicePipelineAdapter(voiceConfig);
    }
    async processListen(input, sessionId) {
        try {
            let actualSessionId = sessionId;
            if (!actualSessionId) {
                actualSessionId = this.sessionManager.createSession().id;
            }
            else {
                const existingSession = this.sessionManager.getSession(actualSessionId);
                if (!existingSession) {
                    actualSessionId = this.sessionManager.createSession().id;
                }
            }
            let response;
            let transcription;
            let confidence;
            let audioMetadata;
            if (typeof input === 'string') {
                response = await this.aiBrainAdapter.processText(input, actualSessionId);
                this.sessionManager.addConversationTurn(actualSessionId, {
                    role: 'user',
                    content: input
                });
                this.sessionManager.addConversationTurn(actualSessionId, {
                    role: 'assistant',
                    content: response
                });
            }
            else {
                const sttResult = await this.voicePipelineAdapter.processAudioSTT(input, actualSessionId);
                transcription = sttResult.transcription;
                confidence = sttResult.confidence;
                audioMetadata = {
                    duration: sttResult.audioMetrics.duration,
                    format: input.format.container,
                    size: input.buffer.length
                };
                response = await this.aiBrainAdapter.processText(transcription, actualSessionId);
                this.sessionManager.addConversationTurn(actualSessionId, {
                    role: 'user',
                    content: transcription
                });
                this.sessionManager.addConversationTurn(actualSessionId, {
                    role: 'assistant',
                    content: response
                });
            }
            const session = this.sessionManager.getSession(actualSessionId);
            return {
                sessionId: actualSessionId,
                transcription,
                response,
                confidence,
                context: {
                    turns: session?.context.turns.length || 0,
                    lastInteraction: session?.lastActive.toISOString() || new Date().toISOString()
                },
                audioMetadata
            };
        }
        catch (error) {
            console.error('Error in processListen:', error);
            throw error;
        }
    }
    async processRespond(input, sessionId) {
        try {
            const session = this.sessionManager.getSession(sessionId);
            if (!session) {
                throw new Error('Session not found or expired');
            }
            const response = await this.aiBrainAdapter.processText(input, sessionId);
            this.sessionManager.addConversationTurn(sessionId, {
                role: 'user',
                content: input
            });
            this.sessionManager.addConversationTurn(sessionId, {
                role: 'assistant',
                content: response
            });
            const updatedSession = this.sessionManager.getSession(sessionId);
            return {
                sessionId,
                response,
                context: {
                    turns: updatedSession?.context.turns.length || 0,
                    lastInteraction: updatedSession?.lastActive.toISOString() || new Date().toISOString()
                }
            };
        }
        catch (error) {
            console.error('Error in processRespond:', error);
            throw error;
        }
    }
    async processSpeak(text, voiceParams, sessionId) {
        try {
            const audioBuffer = await this.voicePipelineAdapter.processTextTTS(text, voiceParams, sessionId);
            const lipSyncData = await this.voicePipelineAdapter.generateLipSyncData(text, voiceParams);
            return {
                audioBuffer,
                lipSyncData
            };
        }
        catch (error) {
            console.error('Error in processSpeak:', error);
            throw error;
        }
    }
    getSessionInfo(sessionId) {
        return this.sessionManager.getSession(sessionId);
    }
    deleteSession(sessionId) {
        this.aiBrainAdapter.endSession(sessionId);
        this.voicePipelineAdapter.endConversationSession(sessionId);
        return this.sessionManager.deleteSession(sessionId);
    }
}
exports.ApiService = ApiService;
//# sourceMappingURL=ApiService.js.map