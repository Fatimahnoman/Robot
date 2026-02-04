/// <reference types="node" />
/// <reference types="node" />
import { VoiceIOConfig } from '../../voice_pipeline/services/voice-io-orchestrator.service';
import { AudioStream } from '../../voice_pipeline/interfaces/audio-stream.interface';
import { STTResult } from '../../voice_pipeline/interfaces/stt-service.interface';
import { VoiceParameters } from '../../voice_pipeline/interfaces/tts-service.interface';
import { LipSyncData } from '../../voice_pipeline/interfaces/lip-sync-generator.interface';
export declare class VoicePipelineAdapter {
    private voiceIOService;
    constructor(voiceIOConfig: VoiceIOConfig);
    processAudioSTT(audioStream: AudioStream, sessionId: string): Promise<STTResult>;
    processTextTTS(text: string, voiceParams?: VoiceParameters, sessionId?: string): Promise<Buffer>;
    generateLipSyncData(text: string, voiceParams?: VoiceParameters): Promise<LipSyncData>;
    createAudioStreamFromFile(filePath: string, sessionId: string): AudioStream;
    createAudioStreamFromBuffer(buffer: Buffer, sessionId: string): AudioStream;
    isSessionActive(sessionId: string): boolean;
    startConversationSession(sessionId?: string): string;
    endConversationSession(sessionId: string): void;
}
//# sourceMappingURL=VoicePipelineAdapter.d.ts.map