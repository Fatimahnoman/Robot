/// <reference types="node" />
/// <reference types="node" />
import { STTService, STTResult, STTConfig } from '../interfaces/stt-service.interface';
import { AudioStream } from '../interfaces/audio-stream.interface';
export declare class STTServiceImplementation implements STTService {
    private openai;
    private defaultConfig;
    constructor(config: STTConfig);
    transcribe(audioStream: AudioStream, config?: Partial<STTConfig>): Promise<STTResult>;
    transcribeBuffer(buffer: Buffer, config?: Partial<STTConfig>): Promise<STTResult>;
    validateAudio(audioStream: AudioStream): boolean;
    preprocessAudio(audioStream: AudioStream): Promise<AudioStream>;
    getSupportedFormats(): string[];
    private transcribeWithOpenAI;
    private calculateConfidence;
    private extractAudioMetrics;
}
//# sourceMappingURL=stt-service.service.d.ts.map