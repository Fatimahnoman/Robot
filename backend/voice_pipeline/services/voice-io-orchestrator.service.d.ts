/// <reference types="node" />
/// <reference types="node" />
/// <reference types="node" />
import { EventEmitter } from 'events';
import { STTServiceImplementation } from './stt-service.service';
import { TTSServiceImplementation } from './tts-service.service';
import { LipSyncGeneratorImplementation } from './lip-sync-generator.service';
import { AudioStreamManager } from './audio-stream-manager.service';
import { STTConfig, STTResult } from '../interfaces/stt-service.interface';
import { TTSRequest, TTSResponse, VoiceParameters } from '../interfaces/tts-service.interface';
import { LipSyncData } from '../interfaces/lip-sync-generator.interface';
import { AudioStream } from '../interfaces/audio-stream.interface';
export interface VoiceIOConfig {
    stt: STTConfig;
    tts: {
        apiKey: string;
        model?: string;
        voiceId?: string;
        speed?: number;
        pitch?: number;
        responseFormat?: 'mp3' | 'opus' | 'aac' | 'flac';
        temperature?: number;
    };
    defaultVoiceParams?: VoiceParameters;
}
export interface VoiceIOResponse {
    audioStream: AudioStream;
    lipSyncData: LipSyncData;
}
export declare class VoiceIOService extends EventEmitter {
    private sttService;
    private ttsService;
    private lipSyncGenerator;
    private audioStreamManager;
    private activeSessions;
    private defaultVoiceParams;
    constructor(config: VoiceIOConfig);
    processAudioInput(audioStream: AudioStream, sessionId: string): Promise<STTResult>;
    processTextToSpeech(ttsRequest: TTSRequest): Promise<VoiceIOResponse>;
    textToSpeech(text: string, voiceParams?: VoiceParameters, sessionId?: string): Promise<TTSResponse>;
    getLipSyncData(text: string, voiceParams?: VoiceParameters): Promise<LipSyncData>;
    startConversationSession(sessionId?: string): string;
    endConversationSession(sessionId: string): void;
    createAudioStream(sampleRate?: number): AudioStream;
    addAudioData(streamId: string, buffer: Buffer): void;
    getAudioStream(streamId: string): AudioStream | undefined;
    isSessionActive(sessionId: string): boolean;
    getActiveSessions(): string[];
    getSTTService(): STTServiceImplementation;
    getTTSService(): TTSServiceImplementation;
    getLipSyncGenerator(): LipSyncGeneratorImplementation;
    getAudioStreamManager(): AudioStreamManager;
    cleanup(): void;
}
//# sourceMappingURL=voice-io-orchestrator.service.d.ts.map