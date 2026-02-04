import { AudioStream } from './audio-stream.interface';
export interface TTSRequest {
    text: string;
    voiceId: string;
    speed: number;
    pitch: number;
    emphasis: EmphasisSettings;
    sessionId: string;
    model?: string;
    responseFormat?: 'mp3' | 'opus' | 'aac' | 'flac';
    temperature?: number;
    apiKey: string;
}
export interface EmphasisSettings {
    volume: number;
    rate: number;
    pitch: number;
}
export interface VoiceParameters {
    voiceId: string;
    speed: number;
    pitch: number;
    emphasis: EmphasisSettings;
}
export interface TTSConfig {
    apiKey: string;
    model?: string;
    voiceId?: string;
    speed?: number;
    pitch?: number;
    responseFormat?: 'mp3' | 'opus' | 'aac' | 'flac';
    temperature?: number;
}
export interface TTSResponse {
    audioStream: AudioStream;
    durationMs: number;
}
export interface TTSService {
    synthesize(request: TTSRequest): Promise<TTSResponse>;
    synthesizeText(text: string, params: VoiceParameters, config?: Partial<TTSConfig>): Promise<TTSResponse>;
    getSupportedVoices(): string[];
    validateText(text: string): boolean;
    getVoiceOptions(): VoiceOption[];
}
export interface VoiceOption {
    id: string;
    name: string;
    description: string;
    gender: 'male' | 'female' | 'neutral';
    accent: string;
    supportedEmotions: string[];
}
//# sourceMappingURL=tts-service.interface.d.ts.map