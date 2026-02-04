/// <reference types="node" />
/// <reference types="node" />
export declare class AudioConverter {
    static convertToStandardFormat(inputPath: string, outputPath: string, targetSampleRate?: number): Promise<void>;
    static convertBufferToStandardFormat(audioBuffer: Buffer, targetSampleRate?: number): Promise<Buffer>;
    static isSupportedFormat(format: string): boolean;
    static getAudioMetadata(filePath: string): Promise<{
        duration: number;
        sampleRate: number;
        channels: number;
        bitDepth: number;
    }>;
}
//# sourceMappingURL=audio-converter.d.ts.map