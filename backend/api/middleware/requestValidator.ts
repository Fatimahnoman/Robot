// backend/api/middleware/requestValidator.ts
import { Request, Response, NextFunction } from 'express';
import { ValidationError } from './errorHandler';

export const requestValidator = (requiredFields: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Check for required fields in body
    const missingFields: string[] = [];

    for (const field of requiredFields) {
      if (!(field in req.body)) {
        missingFields.push(field);
      }
    }

    // If there are missing fields, return error
    if (missingFields.length > 0) {
      return next(new ValidationError(`Missing required fields: ${missingFields.join(', ')}`));
    }

    // Validate session ID if provided
    if (req.body.sessionId) {
      // Basic UUID validation
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(req.body.sessionId)) {
        return next(new ValidationError('Invalid session ID format'));
      }
    }

    next();
  };
};

// Additional middleware for audio validation
export const validateAudioUpload = (req: Request, res: Response, next: NextFunction) => {
  if (req.files && Array.isArray(req.files) && req.files.length > 0) {
    const file = req.files[0];

    // Check if file exists
    if (!file) {
      return next(new ValidationError('Audio file is required'));
    }

    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return next(new ValidationError('Audio file is too large. Maximum size is 10MB.'));
    }

    // Check file type
    const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/m4a'];
    if (!allowedTypes.includes(file.mimetype)) {
      return next(new ValidationError(`Unsupported audio format. Supported formats: ${allowedTypes.join(', ')}`));
    }
  } else if (!req.body.input) {
    return next(new ValidationError('Either audio file or text input is required'));
  }

  next();
};