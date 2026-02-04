"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.speakController = void 0;
const ApiService_1 = require("../services/ApiService");
const speakController = async (req, res, sessionManager) => {
    try {
        const { text, voiceId, speed, pitch, sessionId } = req.body;
        if (!text) {
            res.status(400).json({
                error: 'Text is required'
            });
            return;
        }
        if (!apiService) {
            const openaiConfig = {
                apiKey: process.env.OPENAI_API_KEY,
                model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
                maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500'),
                temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7')
            };
            const voiceConfig = {
                stt: {
                    apiKey: process.env.OPENAI_API_KEY,
                    model: 'whisper-1',
                    language: 'en',
                    temperature: 0.2,
                    responseFormat: 'verbose_json'
                },
                tts: {
                    apiKey: process.env.OPENAI_API_KEY,
                    model: 'tts-1',
                    voiceId: 'alloy',
                    speed: 1.0,
                    pitch: 1.0,
                    responseFormat: 'mp3',
                    temperature: 0.7
                },
                defaultVoiceParams: {
                    voiceId: 'alloy',
                    speed: 1.0,
                    pitch: 1.0,
                    emphasis: {
                        volume: 0.8,
                        rate: 1.0,
                        pitch: 1.0
                    }
                }
            };
            apiService = new ApiService_1.ApiService(sessionManager, openaiConfig, voiceConfig);
        }
        const voiceParams = voiceId || speed || pitch ? {
            voiceId: voiceId || 'alloy',
            speed: speed || 1.0,
            pitch: pitch || 1.0,
            emphasis: {
                volume: 0.8,
                rate: 1.0,
                pitch: 1.0
            }
        } : undefined;
        const result = await apiService.processSpeak(text, voiceParams, sessionId);
        res.set('Content-Type', 'audio/mpeg');
        if (result.lipSyncData) {
            res.set('X-LipSync-Data', JSON.stringify(result.lipSyncData));
        }
        res.send(result.audioBuffer);
    }
    catch (error) {
        console.error('Error in speakController:', error);
        res.status(500).json({
            error: 'Failed to process speak request',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};
exports.speakController = speakController;
//# sourceMappingURL=speakController.js.map