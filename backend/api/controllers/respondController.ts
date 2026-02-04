// backend/api/controllers/respondController.ts
import { Request, Response } from 'express';
import { SessionManager } from '../services/SessionManager';
import { ApiService, RespondResponse } from '../services/ApiService';

export const respondController = async (req: Request, res: Response, sessionManager: SessionManager, apiService: ApiService): Promise<void> => {
  try {
    // Get input and session ID from request body
    const { input, sessionId } = req.body;

    // Validate required fields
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

    // Process the response request
    const result: RespondResponse = await apiService.processRespond(input, sessionId);

    // Send response
    res.status(200).json(result);
  } catch (error) {
    console.error('Error in respondController:', error);
    res.status(500).json({
      error: 'Failed to process respond request',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};