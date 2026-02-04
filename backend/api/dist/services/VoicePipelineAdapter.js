"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VoicePipelineAdapter = void 0;
const voice_io_orchestrator_service_1 = require("../../voice_pipeline/services/voice-io-orchestrator.service");
const fs_1 = require("fs");
class VoicePipelineAdapter {
    constructor(voiceIOConfig) {
        this.voiceIOService = new voice_io_orchestrator_service_1.VoiceIOService(voiceIOConfig);
    }
    async processAudioSTT(audioStream, sessionId) {
        try {
            if (!this.voiceIOService.isSessionActive(sessionId)) {
                this.voiceIOService.startConversationSession(sessionId);
            }
            const result = await this.voiceIOService.processAudioInput(audioStream, sessionId);
            return result;
        }
        catch (error) {
            console.error('Error processing audio with STT:', error);
            throw error;
        }
    }
    async processTextTTS(text, voiceParams, sessionId) {
        try {
            const actualSessionId = sessionId || `tts_session_${Date.now()}`;
            if (!this.voiceIOService.isSessionActive(actualSessionId)) {
                this.voiceIOService.startConversationSession(actualSessionId);
            }
            const response = await this.voiceIOService.textToSpeech(text, voiceParams, actualSessionId);
            return response.audioStream.buffer;
        }
        catch (error) {
            console.error('Error processing text with TTS:', error);
            throw error;
        }
    }
    async generateLipSyncData(text, voiceParams) {
        try {
            const lipSyncData = await this.voiceIOService.getLipSyncData(text, voiceParams || undefined);
            return lipSyncData;
        }
        catch (error) {
            console.error('Error generating lip-sync data:', error);
            throw error;
        }
    }
    createAudioStreamFromFile(filePath, sessionId) {
        const buffer = (0, fs_1.readFileSync)(filePath);
        return {
            streamId: sessionId,
            format: {
                codec: 'pcm_s16le',
                container: 'wav',
                sampleRate: 22050,
                channels: 1,
                bitDepth: 16
            },
            sampleRate: 22050,
            channels: 1,
            bitsPerSample: 16,
            buffer,
            timestamp: new Date()
        };
    }
    createAudioStreamFromBuffer(buffer, sessionId) {
        return {
            streamId: sessionId,
            format: {
                codec: 'pcm_s16le',
                container: 'wav',
                sampleRate: 22050,
                channels: 1,
                bitDepth: 16
            },
            sampleRate: 22050,
            channels: 1,
            bitsPerSample: 16,
            buffer,
            timestamp: new Date()
        };
    }
    isSessionActive(sessionId) {
        return this.voiceIOService.isSessionActive(sessionId);
    }
    startConversationSession(sessionId) {
        return this.voiceIOService.startConversationSession(sessionId);
    }
    endConversationSession(sessionId) {
        this.voiceIOService.endConversationSession(sessionId);
    }
}
exports.VoicePipelineAdapter = VoicePipelineAdapter;
//# sourceMappingURL=VoicePipelineAdapter.js.map