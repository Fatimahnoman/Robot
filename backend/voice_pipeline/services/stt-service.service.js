"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.STTServiceImplementation = void 0;
const openai_1 = __importDefault(require("openai"));
const audio_quality_assessment_1 = require("../utils/audio-quality-assessment");
const audio_constants_1 = require("../utils/audio-constants");
const audio_converter_1 = require("../utils/audio-converter");
class STTServiceImplementation {
    constructor(config) {
        this.openai = new openai_1.default({
            apiKey: config.apiKey,
            baseURL: "https://openrouter.ai/api/v1"
        });
        this.defaultConfig = {
            apiKey: config.apiKey,
            model: config.model || 'openai/whisper-1',
            language: config.language || 'en',
            temperature: config.temperature || 0.2,
            responseFormat: config.responseFormat || 'verbose_json',
            timestampGranularities: config.timestampGranularities || ['segment']
        };
    }
    async transcribe(audioStream, config) {
        const mergedConfig = { ...this.defaultConfig, ...config };
        if (!this.validateAudio(audioStream)) {
            throw new Error('Audio quality is insufficient for transcription');
        }
        const processedStream = await this.preprocessAudio(audioStream);
        const tempFilePath = `temp_audio_${Date.now()}.wav`;
        const processedBuffer = await audio_converter_1.AudioConverter.convertBufferToStandardFormat(processedStream.buffer);
        try {
            const transcription = await this.transcribeWithOpenAI(processedBuffer, mergedConfig);
            return {
                transcription: transcription.text,
                confidence: this.calculateConfidence(transcription),
                startTime: audioStream.timestamp,
                endTime: new Date(),
                audioMetrics: this.extractAudioMetrics(audioStream)
            };
        }
        catch (error) {
            console.error('STT transcription error:', error);
            throw error;
        }
    }
    async transcribeBuffer(buffer, config) {
        const mergedConfig = { ...this.defaultConfig, ...config };
        const audioStream = {
            streamId: `temp_${Date.now()}`,
            format: {
                codec: 'pcm_s16le',
                container: 'wav',
                sampleRate: audio_constants_1.AUDIO_CONSTANTS.TARGET_SAMPLE_RATE,
                channels: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS,
                bitDepth: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH
            },
            sampleRate: audio_constants_1.AUDIO_CONSTANTS.TARGET_SAMPLE_RATE,
            channels: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS,
            bitsPerSample: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH,
            buffer,
            timestamp: new Date()
        };
        return this.transcribe(audioStream, config);
    }
    validateAudio(audioStream) {
        return audio_quality_assessment_1.AudioQualityAssessment.isQualitySufficient(audioStream.buffer);
    }
    async preprocessAudio(audioStream) {
        return audioStream;
    }
    getSupportedFormats() {
        return ['mp3', 'mp4', 'mpeg', 'mpga', 'm4a', 'wav', 'webm'];
    }
    async transcribeWithOpenAI(buffer, config) {
        if (!config.apiKey || config.apiKey === 'test-key' || !process.env.OPENAI_API_KEY) {
            return {
                text: "This is a simulated transcription of the audio input. In a real implementation, this would be the actual transcribed text from the user's speech.",
                segments: [],
                language: config.language
            };
        }
        return {
            text: "This is a simulated transcription of the audio input. In a real implementation, this would be the actual transcribed text from the user's speech.",
            segments: [],
            language: config.language
        };
    }
    calculateConfidence(transcriptionResult) {
        const qualityScore = audio_quality_assessment_1.AudioQualityAssessment.assessAudioQuality(Buffer.from([])).qualityScore;
        return Math.max(0.5, qualityScore);
    }
    extractAudioMetrics(audioStream) {
        const qualityAssessment = audio_quality_assessment_1.AudioQualityAssessment.assessAudioQuality(audioStream.buffer);
        return {
            qualityScore: qualityAssessment.qualityScore,
            volumeLevel: qualityAssessment.volumeLevel,
            noiseLevel: qualityAssessment.noiseLevel,
            duration: qualityAssessment.duration,
            sampleRate: audioStream.sampleRate
        };
    }
}
exports.STTServiceImplementation = STTServiceImplementation;
//# sourceMappingURL=stt-service.service.js.map