"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioBufferManager = void 0;
const events_1 = require("events");
const audio_constants_1 = require("./audio-constants");
class AudioBufferManager extends events_1.EventEmitter {
    constructor(config) {
        super();
        this.chunks = [];
        this.accumulatedBuffer = Buffer.alloc(0);
        this.sequenceCounter = 0;
        this.startTime = null;
        this.config = {
            chunkDurationMs: config?.chunkDurationMs || audio_constants_1.AUDIO_CONSTANTS.CHUNK_DURATION_MS,
            maxBufferSize: config?.maxBufferSize || audio_constants_1.AUDIO_CONSTANTS.BUFFER_SIZE,
            sampleRate: config?.sampleRate || audio_constants_1.AUDIO_CONSTANTS.TARGET_SAMPLE_RATE
        };
    }
    addAudioData(buffer) {
        if (!this.startTime) {
            this.startTime = new Date();
        }
        this.accumulatedBuffer = Buffer.concat([this.accumulatedBuffer, buffer]);
        const bytesPerSample = audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH / 8;
        const samplesPerChunk = (this.config.chunkDurationMs * this.config.sampleRate) / 1000;
        const bytesPerChunk = samplesPerChunk * bytesPerSample * audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS;
        while (this.accumulatedBuffer.length >= bytesPerChunk) {
            const chunkBuffer = this.accumulatedBuffer.subarray(0, bytesPerChunk);
            this.accumulatedBuffer = this.accumulatedBuffer.subarray(bytesPerChunk);
            const chunk = {
                buffer: chunkBuffer,
                timestamp: new Date(),
                sequenceNumber: this.sequenceCounter++,
                durationMs: this.config.chunkDurationMs
            };
            this.chunks.push(chunk);
            this.emit('chunkReady', chunk);
        }
    }
    getNextChunk() {
        if (this.chunks.length > 0) {
            return this.chunks.shift() || null;
        }
        return null;
    }
    getAllChunks() {
        const chunks = [...this.chunks];
        this.chunks = [];
        return chunks;
    }
    getPartialBuffer() {
        return this.accumulatedBuffer;
    }
    clear() {
        this.chunks = [];
        this.accumulatedBuffer = Buffer.alloc(0);
        this.sequenceCounter = 0;
        this.startTime = null;
    }
    getStats() {
        const accumulatedTimeMs = this.calculateBufferedTime(this.accumulatedBuffer);
        return {
            totalChunks: this.chunks.length,
            bufferedTimeMs: this.chunks.length * this.config.chunkDurationMs + accumulatedTimeMs,
            accumulatedBytes: this.accumulatedBuffer.length
        };
    }
    calculateBufferedTime(buffer) {
        const bytesPerSample = audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH / 8;
        const totalSamples = buffer.length / (bytesPerSample * audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS);
        return (totalSamples / this.config.sampleRate) * 1000;
    }
    isFull() {
        return this.accumulatedBuffer.length >= this.config.maxBufferSize;
    }
    setConfig(config) {
        this.config = { ...this.config, ...config };
    }
}
exports.AudioBufferManager = AudioBufferManager;
//# sourceMappingURL=audio-buffer-manager.js.map