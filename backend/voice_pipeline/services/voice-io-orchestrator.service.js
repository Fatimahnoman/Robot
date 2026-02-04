"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VoiceIOService = void 0;
const events_1 = require("events");
const uuid_1 = require("uuid");
const stt_service_service_1 = require("./stt-service.service");
const tts_service_service_1 = require("./tts-service.service");
const lip_sync_generator_service_1 = require("./lip-sync-generator.service");
const audio_stream_manager_service_1 = require("./audio-stream-manager.service");
const audio_constants_1 = require("../utils/audio-constants");
class VoiceIOService extends events_1.EventEmitter {
    constructor(config) {
        super();
        this.activeSessions = new Map();
        this.sttService = new stt_service_service_1.STTServiceImplementation(config.stt);
        this.ttsService = new tts_service_service_1.TTSServiceImplementation(config.tts);
        this.lipSyncGenerator = new lip_sync_generator_service_1.LipSyncGeneratorImplementation();
        this.audioStreamManager = new audio_stream_manager_service_1.AudioStreamManager();
        this.defaultVoiceParams = config.defaultVoiceParams || {
            voiceId: config.tts.voiceId || 'alloy',
            speed: config.tts.speed || 1.0,
            pitch: config.tts.pitch || 1.0,
            emphasis: {
                volume: 0.8,
                rate: 1.0,
                pitch: 1.0
            }
        };
    }
    async processAudioInput(audioStream, sessionId) {
        if (!this.activeSessions.has(sessionId)) {
            throw new Error(`Session with ID ${sessionId} does not exist`);
        }
        this.emit('audioInputProcessing', sessionId, audioStream);
        try {
            const result = await this.sttService.transcribe(audioStream);
            this.emit('audioInputProcessed', sessionId, result);
            return result;
        }
        catch (error) {
            this.emit('audioInputError', sessionId, error);
            throw error;
        }
    }
    async processTextToSpeech(ttsRequest) {
        this.emit('textToSpeechProcessing', ttsRequest.sessionId, ttsRequest.text);
        try {
            const ttsResponse = await this.ttsService.synthesize(ttsRequest);
            const lipSyncData = await this.lipSyncGenerator.generateFromAudio(ttsResponse.audioStream);
            const response = {
                audioStream: ttsResponse.audioStream,
                lipSyncData
            };
            this.emit('textToSpeechProcessed', ttsRequest.sessionId, response);
            return response;
        }
        catch (error) {
            this.emit('textToSpeechError', ttsRequest.sessionId, error);
            throw error;
        }
    }
    async textToSpeech(text, voiceParams, sessionId) {
        const params = voiceParams || this.defaultVoiceParams;
        const actualSessionId = sessionId || `tts_session_${Date.now()}`;
        const request = {
            text,
            voiceId: params.voiceId,
            speed: params.speed,
            pitch: params.pitch,
            emphasis: params.emphasis,
            sessionId: actualSessionId,
            model: this.ttsService['defaultConfig'].model,
            responseFormat: this.ttsService['defaultConfig'].responseFormat,
            temperature: this.ttsService['defaultConfig'].temperature,
            apiKey: this.ttsService['defaultConfig'].apiKey
        };
        return this.ttsService.synthesize(request);
    }
    async getLipSyncData(text, voiceParams) {
        const params = voiceParams || this.defaultVoiceParams;
        return this.lipSyncGenerator.generateFromText(text, params);
    }
    startConversationSession(sessionId) {
        const id = sessionId || (0, uuid_1.v4)();
        this.activeSessions.set(id, new Date());
        this.emit('conversationSessionStarted', id);
        return id;
    }
    endConversationSession(sessionId) {
        if (this.activeSessions.has(sessionId)) {
            this.activeSessions.delete(sessionId);
            this.audioStreamManager.cleanupStream(sessionId);
            this.emit('conversationSessionEnded', sessionId);
        }
    }
    createAudioStream(sampleRate = audio_constants_1.AUDIO_CONSTANTS.TARGET_SAMPLE_RATE) {
        return this.audioStreamManager.createAudioStream({
            sampleRate,
            channels: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS,
            bitDepth: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH,
            format: 'pcm_s16le'
        });
    }
    addAudioData(streamId, buffer) {
        this.audioStreamManager.addAudioData(streamId, buffer);
    }
    getAudioStream(streamId) {
        return this.audioStreamManager.getAudioStream(streamId);
    }
    isSessionActive(sessionId) {
        return this.activeSessions.has(sessionId);
    }
    getActiveSessions() {
        return Array.from(this.activeSessions.keys());
    }
    getSTTService() {
        return this.sttService;
    }
    getTTSService() {
        return this.ttsService;
    }
    getLipSyncGenerator() {
        return this.lipSyncGenerator;
    }
    getAudioStreamManager() {
        return this.audioStreamManager;
    }
    cleanup() {
        this.audioStreamManager.cleanupAll();
        this.activeSessions.clear();
        this.emit('serviceCleanedUp');
    }
}
exports.VoiceIOService = VoiceIOService;
//# sourceMappingURL=voice-io-orchestrator.service.js.map