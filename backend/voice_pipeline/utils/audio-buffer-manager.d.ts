/// <reference types="node" />
/// <reference types="node" />
/// <reference types="node" />
import { EventEmitter } from 'events';
export interface AudioChunk {
    buffer: Buffer;
    timestamp: Date;
    sequenceNumber: number;
    durationMs: number;
}
export interface AudioBufferConfig {
    chunkDurationMs: number;
    maxBufferSize: number;
    sampleRate: number;
}
export declare class AudioBufferManager extends EventEmitter {
    private chunks;
    private config;
    private accumulatedBuffer;
    private sequenceCounter;
    private startTime;
    constructor(config?: Partial<AudioBufferConfig>);
    addAudioData(buffer: Buffer): void;
    getNextChunk(): AudioChunk | null;
    getAllChunks(): AudioChunk[];
    getPartialBuffer(): Buffer;
    clear(): void;
    getStats(): {
        totalChunks: number;
        bufferedTimeMs: number;
        accumulatedBytes: number;
    };
    private calculateBufferedTime;
    isFull(): boolean;
    setConfig(config: Partial<AudioBufferConfig>): void;
}
//# sourceMappingURL=audio-buffer-manager.d.ts.map