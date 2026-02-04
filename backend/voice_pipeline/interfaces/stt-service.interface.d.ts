/// <reference types="node" />
/// <reference types="node" />
import { AudioStream } from './audio-stream.interface';
export interface STTResult {
    transcription: string;
    confidence: number;
    startTime: Date;
    endTime: Date;
    audioMetrics: AudioMetrics;
}
export interface AudioMetrics {
    qualityScore: number;
    volumeLevel: number;
    noiseLevel: number;
    duration: number;
    sampleRate: number;
}
export interface STTConfig {
    apiKey: string;
    model?: string;
    language?: string;
    temperature?: number;
    responseFormat?: 'json' | 'text' | 'srt' | 'vtt' | 'verbose_json';
    timestampGranularities?: ('word' | 'segment')[];
}
export interface STTService {
    transcribe(audioStream: AudioStream, config?: Partial<STTConfig>): Promise<STTResult>;
    transcribeBuffer(buffer: Buffer, config?: Partial<STTConfig>): Promise<STTResult>;
    validateAudio(audioStream: AudioStream): boolean;
    preprocessAudio(audioStream: AudioStream): Promise<AudioStream>;
    getSupportedFormats(): string[];
}
//# sourceMappingURL=stt-service.interface.d.ts.map