"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioStreamManager = void 0;
const events_1 = require("events");
const uuid_1 = require("uuid");
const audio_buffer_manager_1 = require("../utils/audio-buffer-manager");
const audio_quality_assessment_1 = require("../utils/audio-quality-assessment");
const audio_constants_1 = require("../utils/audio-constants");
class AudioStreamManager extends events_1.EventEmitter {
    constructor() {
        super();
        this.streams = new Map();
        this.bufferManagers = new Map();
        this.activeRecordings = new Set();
    }
    createAudioStream(config) {
        const streamId = (0, uuid_1.v4)();
        const audioStream = {
            streamId,
            format: {
                codec: config.format,
                container: 'raw',
                sampleRate: config.sampleRate,
                channels: config.channels,
                bitDepth: config.bitDepth
            },
            sampleRate: config.sampleRate,
            channels: config.channels,
            bitsPerSample: config.bitDepth,
            buffer: Buffer.alloc(0),
            timestamp: new Date(),
            metadata: {}
        };
        this.streams.set(streamId, audioStream);
        const bufferManager = new audio_buffer_manager_1.AudioBufferManager({
            chunkDurationMs: audio_constants_1.AUDIO_CONSTANTS.CHUNK_DURATION_MS,
            sampleRate: config.sampleRate
        });
        bufferManager.on('chunkReady', (chunk) => {
            this.emit('audioChunkReady', streamId, chunk);
        });
        this.bufferManagers.set(streamId, bufferManager);
        return audioStream;
    }
    addAudioData(streamId, buffer) {
        const stream = this.streams.get(streamId);
        if (!stream) {
            throw new Error(`Stream with ID ${streamId} does not exist`);
        }
        stream.buffer = Buffer.concat([stream.buffer, buffer]);
        stream.timestamp = new Date();
        const bufferManager = this.bufferManagers.get(streamId);
        if (bufferManager) {
            bufferManager.addAudioData(buffer);
        }
        this.emit('audioDataAdded', streamId, buffer);
    }
    startRecording(streamId) {
        if (!this.streams.has(streamId)) {
            throw new Error(`Stream with ID ${streamId} does not exist`);
        }
        this.activeRecordings.add(streamId);
        this.emit('recordingStarted', streamId);
    }
    stopRecording(streamId) {
        if (!this.activeRecordings.has(streamId)) {
            throw new Error(`Recording for stream ID ${streamId} is not active`);
        }
        this.activeRecordings.delete(streamId);
        this.emit('recordingStopped', streamId);
    }
    getAudioStream(streamId) {
        return this.streams.get(streamId);
    }
    getNextChunk(streamId) {
        const bufferManager = this.bufferManagers.get(streamId);
        if (!bufferManager) {
            return null;
        }
        return bufferManager.getNextChunk();
    }
    getAllChunks(streamId) {
        const bufferManager = this.bufferManagers.get(streamId);
        if (!bufferManager) {
            return [];
        }
        return bufferManager.getAllChunks();
    }
    assessAudioQuality(buffer) {
        return audio_quality_assessment_1.AudioQualityAssessment.assessAudioQuality(buffer);
    }
    isQualitySufficient(buffer) {
        return audio_quality_assessment_1.AudioQualityAssessment.isQualitySufficient(buffer);
    }
    detectAudioFormat(buffer) {
        return {
            codec: 'pcm_s16le',
            container: 'raw',
            sampleRate: audio_constants_1.AUDIO_CONSTANTS.TARGET_SAMPLE_RATE,
            channels: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS,
            bitDepth: audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH
        };
    }
    async startRealTimeStreaming(streamId, audioSource) {
        if (!this.streams.has(streamId)) {
            throw new Error(`Stream with ID ${streamId} does not exist`);
        }
        this.activeRecordings.add(streamId);
        audioSource.on('data', (chunk) => {
            this.addAudioData(streamId, chunk);
        });
        this.emit('streamingStarted', streamId);
    }
    getStreamStats(streamId) {
        const stream = this.streams.get(streamId);
        if (!stream) {
            return null;
        }
        const bufferManager = this.bufferManagers.get(streamId);
        const stats = bufferManager ? bufferManager.getStats() : { bufferedTimeMs: 0 };
        return {
            bufferLength: stream.buffer.length,
            durationMs: stats.bufferedTimeMs,
            isRecording: this.activeRecordings.has(streamId),
            qualityMetrics: stream.buffer.length > 0 ? this.assessAudioQuality(stream.buffer) : null
        };
    }
    cleanupStream(streamId) {
        this.streams.delete(streamId);
        this.bufferManagers.delete(streamId);
        this.activeRecordings.delete(streamId);
        this.emit('streamCleanedUp', streamId);
    }
    cleanupAll() {
        for (const streamId of this.streams.keys()) {
            this.cleanupStream(streamId);
        }
    }
}
exports.AudioStreamManager = AudioStreamManager;
//# sourceMappingURL=audio-stream-manager.service.js.map