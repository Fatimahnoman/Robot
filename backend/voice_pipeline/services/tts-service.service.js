"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TTSServiceImplementation = void 0;
const openai_1 = __importDefault(require("openai"));
const uuid_1 = require("uuid");
const audio_constants_1 = require("../utils/audio-constants");
class TTSServiceImplementation {
    constructor(config) {
        this.openai = new openai_1.default({
            apiKey: config.apiKey,
            baseURL: "https://openrouter.ai/api/v1"
        });
        this.defaultConfig = {
            apiKey: config.apiKey,
            model: config.model || 'openai/tts-1',
            voiceId: config.voiceId || 'alloy',
            speed: config.speed || 1.0,
            pitch: config.pitch || 1.0,
            responseFormat: config.responseFormat || 'mp3',
            temperature: config.temperature || 0.7
        };
    }
    async synthesize(request) {
        const config = {
            ...this.defaultConfig,
            ...request
        };
        if (!this.validateText(request.text)) {
            throw new Error('Invalid text for synthesis');
        }
        try {
            const audioBuffer = await this.synthesizeWithOpenAI(request, config);
            const audioStream = {
                streamId: (0, uuid_1.v4)(),
                format: {
                    codec: 'pcm_s16le',
                    container: config.responseFormat || 'mp3',
                    sampleRate: audio_constants_1.AUDIO_CONSTANTS.TARGET_SAMPLE_RATE,
                    channels: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS,
                    bitDepth: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH
                },
                sampleRate: audio_constants_1.AUDIO_CONSTANTS.TARGET_SAMPLE_RATE,
                channels: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS,
                bitsPerSample: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH,
                buffer: audioBuffer,
                timestamp: new Date(),
                durationMs: this.calculateDuration(audioBuffer)
            };
            return {
                audioStream,
                durationMs: this.calculateDuration(audioBuffer)
            };
        }
        catch (error) {
            console.error('TTS synthesis error:', error);
            throw error;
        }
    }
    async synthesizeText(text, params, config) {
        const request = {
            text,
            voiceId: params.voiceId,
            speed: params.speed,
            pitch: params.pitch,
            emphasis: params.emphasis,
            sessionId: `synthesis_${Date.now()}`,
            model: config?.model || this.defaultConfig.model,
            responseFormat: config?.responseFormat || this.defaultConfig.responseFormat,
            temperature: config?.temperature || this.defaultConfig.temperature,
            apiKey: this.defaultConfig.apiKey
        };
        return this.synthesize(request);
    }
    getSupportedVoices() {
        return ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'];
    }
    validateText(text) {
        if (!text || typeof text !== 'string') {
            return false;
        }
        if (text.length > 4096) {
            return false;
        }
        return true;
    }
    getVoiceOptions() {
        return [
            {
                id: 'alloy',
                name: 'Alloy',
                description: 'Modern and versatile voice',
                gender: 'neutral',
                accent: 'American',
                supportedEmotions: ['calm', 'confident']
            },
            {
                id: 'echo',
                name: 'Echo',
                description: 'Warm and engaging voice',
                gender: 'male',
                accent: 'American',
                supportedEmotions: ['friendly', 'enthusiastic']
            },
            {
                id: 'fable',
                name: 'Fable',
                description: 'Rich and expressive voice',
                gender: 'female',
                accent: 'British',
                supportedEmotions: ['narrative', 'expressive']
            },
            {
                id: 'onyx',
                name: 'Onyx',
                description: 'Deep and authoritative voice',
                gender: 'male',
                accent: 'American',
                supportedEmotions: ['serious', 'dramatic']
            },
            {
                id: 'nova',
                name: 'Nova',
                description: 'Light and cheerful voice',
                gender: 'female',
                accent: 'American',
                supportedEmotions: ['cheerful', 'casual']
            },
            {
                id: 'shimmer',
                name: 'Shimmer',
                description: 'Bright and crisp voice',
                gender: 'female',
                accent: 'American',
                supportedEmotions: ['positive', 'energetic']
            }
        ];
    }
    async synthesizeWithOpenAI(request, config) {
        if (!config.apiKey || config.apiKey === 'test-key' || !process.env.OPENAI_API_KEY) {
            return Buffer.from(`Simulated audio for: ${request.text}`);
        }
        return Buffer.from(`Simulated audio for: ${request.text}`);
    }
    calculateDuration(buffer) {
        return buffer.length > 0 ? 2000 : 0;
    }
}
exports.TTSServiceImplementation = TTSServiceImplementation;
//# sourceMappingURL=tts-service.service.js.map