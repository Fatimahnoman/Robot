import { LipSyncGenerator, LipSyncData, LipSyncConfig } from '../interfaces/lip-sync-generator.interface';
import { AudioStream } from '../interfaces/audio-stream.interface';
import { VoiceParameters } from '../interfaces/tts-service.interface';
export declare class LipSyncGeneratorImplementation implements LipSyncGenerator {
    private config;
    constructor(config?: Partial<LipSyncConfig>);
    generateFromAudio(audioStream: AudioStream): Promise<LipSyncData>;
    generateFromText(text: string, voiceParams: VoiceParameters): Promise<LipSyncData>;
    generateFromTTSResponse(ttsResponse: any): Promise<LipSyncData>;
    getSupportedVisemes(): string[];
    validateLipSyncData(data: LipSyncData): boolean;
    getConfig(): LipSyncConfig;
    updateConfig(config: Partial<LipSyncConfig>): void;
    private generatePhonemeFrames;
    private generatePhonemeFramesFromText;
    private convertPhonemesToVisemes;
    private estimateDurationFromText;
    private estimateDuration;
    private getDefaultVisemeMapping;
}
//# sourceMappingURL=lip-sync-generator.service.d.ts.map