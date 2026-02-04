/// <reference types="node" />
/// <reference types="node" />
import { SessionManager } from './SessionManager';
import { OpenAIConfig } from '../../ai_brain/src/interfaces/ai-brain.interface';
import { VoiceIOConfig } from '../../voice_pipeline/services/voice-io-orchestrator.service';
import { AudioStream } from '../../voice_pipeline/interfaces/audio-stream.interface';
import { VoiceParameters } from '../../voice_pipeline/interfaces/tts-service.interface';
export interface ListenResponse {
    sessionId: string;
    transcription?: string;
    response: string;
    confidence?: number;
    context: {
        turns: number;
        lastInteraction: string;
    };
    audioMetadata?: {
        duration: number;
        format: string;
        size: number;
    };
}
export interface RespondResponse {
    sessionId: string;
    response: string;
    confidence?: number;
    context: {
        turns: number;
        lastInteraction: string;
    };
}
export interface SpeakResponse {
    audioBuffer: Buffer;
    lipSyncData?: any;
}
export declare class ApiService {
    private sessionManager;
    private aiBrainAdapter;
    private voicePipelineAdapter;
    constructor(sessionManager: SessionManager, aiBrainConfig: OpenAIConfig, voiceConfig: VoiceIOConfig);
    processListen(input: string | AudioStream, sessionId?: string): Promise<ListenResponse>;
    processRespond(input: string, sessionId: string): Promise<RespondResponse>;
    processSpeak(text: string, voiceParams?: VoiceParameters, sessionId?: string): Promise<SpeakResponse>;
    getSessionInfo(sessionId: string): import("./SessionManager").Session | null;
    deleteSession(sessionId: string): boolean;
}
//# sourceMappingURL=ApiService.d.ts.map