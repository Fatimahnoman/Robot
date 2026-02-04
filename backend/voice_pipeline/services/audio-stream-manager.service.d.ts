/// <reference types="node" />
/// <reference types="node" />
/// <reference types="node" />
import { EventEmitter } from 'events';
import { AudioStream, AudioFormat, AudioStreamConfig, AudioQualityMetrics, AudioChunk } from '../interfaces/audio-stream.interface';
export declare class AudioStreamManager extends EventEmitter {
    private streams;
    private bufferManagers;
    private activeRecordings;
    constructor();
    createAudioStream(config: AudioStreamConfig): AudioStream;
    addAudioData(streamId: string, buffer: Buffer): void;
    startRecording(streamId: string): void;
    stopRecording(streamId: string): void;
    getAudioStream(streamId: string): AudioStream | undefined;
    getNextChunk(streamId: string): AudioChunk | null;
    getAllChunks(streamId: string): AudioChunk[];
    assessAudioQuality(buffer: Buffer): AudioQualityMetrics;
    isQualitySufficient(buffer: Buffer): boolean;
    detectAudioFormat(buffer: Buffer): AudioFormat;
    startRealTimeStreaming(streamId: string, audioSource: any): Promise<void>;
    getStreamStats(streamId: string): {
        bufferLength: number;
        durationMs: number;
        isRecording: boolean;
        qualityMetrics: AudioQualityMetrics | null;
    } | null;
    cleanupStream(streamId: string): void;
    cleanupAll(): void;
}
//# sourceMappingURL=audio-stream-manager.service.d.ts.map