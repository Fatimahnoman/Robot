"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LipSyncGeneratorImplementation = void 0;
class LipSyncGeneratorImplementation {
    constructor(config) {
        this.config = {
            frameRate: config?.frameRate || 30,
            visemeMapping: config?.visemeMapping || this.getDefaultVisemeMapping(),
            intensityThreshold: config?.intensityThreshold || 0.1
        };
    }
    async generateFromAudio(audioStream) {
        const durationMs = audioStream.durationMs || this.estimateDuration(audioStream);
        const phonemeFrames = this.generatePhonemeFrames(durationMs);
        const visemeFrames = this.convertPhonemesToVisemes(phonemeFrames);
        return {
            phonemes: phonemeFrames,
            visemes: visemeFrames,
            durationMs,
            frameRate: this.config.frameRate
        };
    }
    async generateFromText(text, voiceParams) {
        const estimatedDuration = this.estimateDurationFromText(text, voiceParams.speed);
        const phonemeFrames = this.generatePhonemeFramesFromText(text, estimatedDuration);
        const visemeFrames = this.convertPhonemesToVisemes(phonemeFrames);
        return {
            phonemes: phonemeFrames,
            visemes: visemeFrames,
            durationMs: estimatedDuration,
            frameRate: this.config.frameRate
        };
    }
    async generateFromTTSResponse(ttsResponse) {
        const durationMs = ttsResponse.durationMs || 2000;
        const phonemeFrames = this.generatePhonemeFrames(durationMs);
        const visemeFrames = this.convertPhonemesToVisemes(phonemeFrames);
        return {
            phonemes: phonemeFrames,
            visemes: visemeFrames,
            durationMs,
            frameRate: this.config.frameRate
        };
    }
    getSupportedVisemes() {
        return [
            'sil',
            'PP',
            'FF',
            'TH',
            'DD',
            'kk',
            'CH',
            'SS',
            'nn',
            'RR',
            'aa',
            'E',
            'I',
            'O',
            'U'
        ];
    }
    validateLipSyncData(data) {
        if (!data.phonemes || !data.visemes || !data.durationMs) {
            return false;
        }
        if (data.durationMs <= 0 || data.durationMs > 60000) {
            return false;
        }
        if (data.frameRate <= 0 || data.frameRate > 120) {
            return false;
        }
        for (const frame of data.phonemes) {
            if (frame.startTime < 0 || frame.endTime > data.durationMs || frame.startTime >= frame.endTime) {
                return false;
            }
            if (frame.intensity < 0 || frame.intensity > 1) {
                return false;
            }
        }
        for (const frame of data.visemes) {
            if (frame.startTime < 0 || frame.endTime > data.durationMs || frame.startTime >= frame.endTime) {
                return false;
            }
            if (frame.intensity < 0 || frame.intensity > 1) {
                return false;
            }
        }
        return true;
    }
    getConfig() {
        return { ...this.config };
    }
    updateConfig(config) {
        this.config = { ...this.config, ...config };
    }
    generatePhonemeFrames(durationMs) {
        const frames = [];
        const frameDuration = 1000 / this.config.frameRate;
        const phonemes = ['aa', 'E', 'I', 'O', 'U', 'DD', 'kk', 'SS'];
        let currentTime = 0;
        let phonemeIndex = 0;
        while (currentTime < durationMs) {
            const startTime = currentTime;
            const phonemeDuration = Math.min(300, Math.max(100, frameDuration * (1 + Math.random() * 2)));
            const endTime = Math.min(durationMs, startTime + phonemeDuration);
            const positionFactor = Math.min(1, Math.abs((endTime - durationMs / 2) / (durationMs / 2)));
            const intensity = 0.5 + 0.5 * (1 - positionFactor) * Math.random();
            frames.push({
                phoneme: phonemes[phonemeIndex % phonemes.length],
                startTime,
                endTime,
                intensity
            });
            currentTime = endTime;
            phonemeIndex++;
        }
        return frames;
    }
    generatePhonemeFramesFromText(text, durationMs) {
        const vowels = 'aeiouAEIOU';
        const consonants = 'bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ';
        let vowelCount = 0;
        for (const char of text) {
            if (vowels.includes(char)) {
                vowelCount++;
            }
        }
        if (vowelCount === 0) {
            vowelCount = Math.max(1, Math.floor(text.length / 4));
        }
        const frames = [];
        const timePerVowel = durationMs / Math.max(vowelCount, 1);
        const phonemes = ['aa', 'E', 'I', 'O', 'U'];
        for (let i = 0; i < vowelCount; i++) {
            const startTime = i * timePerVowel;
            const endTime = Math.min(durationMs, (i + 1) * timePerVowel);
            const intensity = 0.6 + 0.4 * Math.random();
            frames.push({
                phoneme: phonemes[i % phonemes.length],
                startTime,
                endTime,
                intensity
            });
        }
        return frames;
    }
    convertPhonemesToVisemes(phonemeFrames) {
        const visemeFrames = [];
        for (const phonemeFrame of phonemeFrames) {
            const viseme = this.config.visemeMapping[phonemeFrame.phoneme] || 'sil';
            visemeFrames.push({
                viseme,
                startTime: phonemeFrame.startTime,
                endTime: phonemeFrame.endTime,
                intensity: phonemeFrame.intensity
            });
        }
        return visemeFrames;
    }
    estimateDurationFromText(text, speed) {
        const wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
        const baseDuration = (wordCount / 150) * 60 * 1000;
        return baseDuration / speed;
    }
    estimateDuration(audioStream) {
        return Math.max(500, (audioStream.buffer.length / 1000));
    }
    getDefaultVisemeMapping() {
        return {
            'aa': 'aa',
            'E': 'E',
            'I': 'I',
            'O': 'O',
            'U': 'U',
            'PP': 'PP',
            'FF': 'FF',
            'TH': 'TH',
            'DD': 'DD',
            'kk': 'kk',
            'CH': 'CH',
            'SS': 'SS',
            'nn': 'nn',
            'RR': 'RR',
            'sil': 'sil'
        };
    }
}
exports.LipSyncGeneratorImplementation = LipSyncGeneratorImplementation;
//# sourceMappingURL=lip-sync-generator.service.js.map