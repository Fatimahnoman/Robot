/// <reference types="node" />
/// <reference types="node" />
export declare class AudioQualityAssessment {
    static assessAudioQuality(buffer: Buffer): {
        qualityScore: number;
        isUsable: boolean;
        issues: string[];
        volumeLevel: number;
        noiseLevel: number;
        duration: number;
    };
    static isQualitySufficient(buffer: Buffer): boolean;
    static getDecibelLevel(buffer: Buffer): number;
    static detectSilence(buffer: Buffer, threshold?: number): boolean;
}
//# sourceMappingURL=audio-quality-assessment.d.ts.map