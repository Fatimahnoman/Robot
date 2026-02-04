import { AudioStream } from './audio-stream.interface';
import { VoiceParameters } from './tts-service.interface';
export interface PhonemeFrame {
    phoneme: string;
    startTime: number;
    endTime: number;
    intensity: number;
}
export interface VisemeFrame {
    viseme: string;
    startTime: number;
    endTime: number;
    intensity: number;
}
export interface LipSyncData {
    phonemes: PhonemeFrame[];
    visemes: VisemeFrame[];
    durationMs: number;
    frameRate: number;
}
export interface LipSyncConfig {
    frameRate: number;
    visemeMapping: Record<string, string>;
    intensityThreshold: number;
}
export interface LipSyncGenerator {
    generateFromAudio(audioStream: AudioStream): Promise<LipSyncData>;
    generateFromText(text: string, voiceParams: VoiceParameters): Promise<LipSyncData>;
    generateFromTTSResponse(ttsResponse: any): Promise<LipSyncData>;
    getSupportedVisemes(): string[];
    validateLipSyncData(data: LipSyncData): boolean;
    getConfig(): LipSyncConfig;
    updateConfig(config: Partial<LipSyncConfig>): void;
}
//# sourceMappingURL=lip-sync-generator.interface.d.ts.map