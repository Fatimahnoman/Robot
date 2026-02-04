// backend/api/controllers/speakController.ts
import { Request, Response } from 'express';
import { SessionManager } from '../services/SessionManager';
import { ApiService, SpeakResponse } from '../services/ApiService';
import { VoiceParameters } from '../../voice_pipeline/interfaces/tts-service.interface';

export const speakController = async (req: Request, res: Response, sessionManager: SessionManager, apiService: ApiService): Promise<void> => {
  try {
    // Get text and optional voice parameters from request body
    const { text, voiceId, speed, pitch, sessionId } = req.body;

    // Validate required fields
    if (!text) {
      res.status(400).json({
        error: 'Text is required'
      });
      return;
    }

    // Prepare voice parameters
    const voiceParams: VoiceParameters | undefined = voiceId || speed || pitch ? {
      voiceId: voiceId || 'alloy',
      speed: speed || 1.0,
      pitch: pitch || 1.0,
      emphasis: {
        volume: 0.8,
        rate: 1.0,
        pitch: 1.0
      }
    } : undefined;

    // Process the speak request
    const result: SpeakResponse = await apiService.processSpeak(text, voiceParams, sessionId);

    // Set appropriate headers for audio response
    res.set('Content-Type', 'audio/mpeg'); // Default to mp3

    // Add lip-sync data to headers if available
    if (result.lipSyncData) {
      res.set('X-LipSync-Data', JSON.stringify(result.lipSyncData));
    }

    // Send audio buffer as response
    res.send(result.audioBuffer);
  } catch (error) {
    console.error('Error in speakController:', error);
    res.status(500).json({
      error: 'Failed to process speak request',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};