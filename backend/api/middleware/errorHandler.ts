// backend/api/middleware/errorHandler.ts
import { Request, Response, NextFunction } from 'express';

export class ApiError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends ApiError {
  constructor(message: string) {
    super(message, 400);
    this.name = 'ValidationError';
  }
}

export class ProcessingError extends ApiError {
  constructor(message: string) {
    super(message, 500);
    this.name = 'ProcessingError';
  }
}

export class SessionError extends ApiError {
  constructor(message: string) {
    super(message, 400);
    this.name = 'SessionError';
  }
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log error for monitoring
  console.error(`Error occurred: ${err.message}`, {
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString(),
    stack: err.stack
  });

  let error = { ...err };
  error.message = err.message;

  // Mongoose bad ObjectId
  if ((err as any).name === 'CastError') {
    const message = 'Resource not found';
    error = new ApiError(message, 404);
  }

  // Mongoose duplicate key
  if ((err as any).code === 11000) {
    const message = 'Duplicate field value entered';
    error = new ApiError(message, 400);
  }

  // Mongoose validation error
  if ((err as any).name === 'ValidationError' && (err as any).errors) {
    const message = Object.values((err as any).errors)
      .map((val: any) => val.message)
      .join(', ');
    error = new ApiError(message, 400);
  }

  // Multer error (file upload)
  if ((err as any).code === 'LIMIT_FILE_SIZE') {
    const message = 'File too large';
    error = new ApiError(message, 400);
  }

  if (err instanceof ValidationError) {
    error = err;
  }

  if (err instanceof ProcessingError) {
    error = err;
  }

  if (err instanceof SessionError) {
    error = err;
  }

  if (err instanceof ApiError) {
    error = err;
  }

  // Send response
  res.status((error as ApiError).statusCode || 500).json({
    success: false,
    error: error.message || 'Server Internal Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};