import { TTSService, TTSRequest, TTSResponse, VoiceParameters, TTSConfig, VoiceOption } from '../interfaces/tts-service.interface';
export declare class TTSServiceImplementation implements TTSService {
    private openai;
    private defaultConfig;
    constructor(config: TTSConfig);
    synthesize(request: TTSRequest): Promise<TTSResponse>;
    synthesizeText(text: string, params: VoiceParameters, config?: Partial<TTSConfig>): Promise<TTSResponse>;
    getSupportedVoices(): string[];
    validateText(text: string): boolean;
    getVoiceOptions(): VoiceOption[];
    private synthesizeWithOpenAI;
    private calculateDuration;
}
//# sourceMappingURL=tts-service.service.d.ts.map