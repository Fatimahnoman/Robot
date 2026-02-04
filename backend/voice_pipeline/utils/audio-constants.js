"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.API_CONFIG = exports.AUDIO_FORMATS = exports.AUDIO_CONSTANTS = void 0;
exports.AUDIO_CONSTANTS = {
    DEFAULT_SAMPLE_RATE: 44100,
    TARGET_SAMPLE_RATE: 22050,
    DEFAULT_CHANNELS: 1,
    DEFAULT_BIT_DEPTH: 16,
    CHUNK_DURATION_MS: 100,
    BUFFER_SIZE: 4096,
    MAX_AUDIO_DURATION: 30000,
    MIN_CONFIDENCE_SCORE: 0.7,
    FFT_SIZE: 2048,
    SILENCE_THRESHOLD: -50,
};
exports.AUDIO_FORMATS = {
    INPUT_SUPPORTED: ['wav', 'mp3', 'flac', 'pcm'],
    OUTPUT_SUPPORTED: ['wav', 'mp3'],
    DEFAULT_CODEC: 'pcm_s16le',
    DEFAULT_CONTAINER: 'wav'
};
exports.API_CONFIG = {
    STT_TIMEOUT: 30000,
    TTS_TIMEOUT: 15000,
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000
};
//# sourceMappingURL=audio-constants.js.map