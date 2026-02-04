"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.respondController = void 0;
const ApiService_1 = require("../services/ApiService");
const respondController = async (req, res, sessionManager) => {
    try {
        const { input, sessionId } = req.body;
        if (!input) {
            res.status(400).json({
                error: 'Input is required'
            });
            return;
        }
        if (!sessionId) {
            res.status(400).json({
                error: 'Session ID is required'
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
        const result = await apiService.processRespond(input, sessionId);
        res.status(200).json(result);
    }
    catch (error) {
        console.error('Error in respondController:', error);
        res.status(500).json({
            error: 'Failed to process respond request',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};
exports.respondController = respondController;
//# sourceMappingURL=respondController.js.map