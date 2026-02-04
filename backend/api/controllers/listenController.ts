// backend/api/controllers/listenController.ts
import { Request, Response } from 'express';
import { SessionManager } from '../services/SessionManager';
import { ApiService, ListenResponse } from '../services/ApiService';

export const listenController = async (req: Request, res: Response, sessionManager: SessionManager, apiService: ApiService): Promise<void> => {
  try {

    // Get session ID from query or body
    const sessionId = req.body.sessionId || req.query.sessionId as string | undefined;

    // Determine input type: audio file or text
    let input: string | any; // Using any for audio stream for now
    let audioStream: any = null;

    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      // Audio input
      const file = req.files[0];
      // Create an audio stream from the uploaded file
      audioStream = {
        streamId: sessionId || `audio_${Date.now()}`,
        format: {
          codec: 'pcm_s16le',
          container: file.originalname.split('.').pop() || 'wav',
          sampleRate: 22050,
          channels: 1,
          bitDepth: 16
        },
        sampleRate: 22050,
        channels: 1,
        bitsPerSample: 16,
        buffer: file.buffer,
        timestamp: new Date()
      };
      input = audioStream;
    } else if (req.body.input) {
      // Text input
      input = req.body.input;
    } else if (req.body.text) {
      // Alternative text field
      input = req.body.text;
    } else {
      res.status(400).json({
        error: 'Either audio file or text input is required'
      });
      return;
    }

    // Process the input
    const result: ListenResponse = await apiService.processListen(input, sessionId);

    // Send response
    res.status(200).json(result);
  } catch (error) {
    console.error('Error in listenController:', error);
    res.status(500).json({
      error: 'Failed to process listen request',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};