"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.SessionError = exports.ProcessingError = exports.ValidationError = exports.ApiError = void 0;
class ApiError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.ApiError = ApiError;
class ValidationError extends ApiError {
    constructor(message) {
        super(message, 400);
        this.name = 'ValidationError';
    }
}
exports.ValidationError = ValidationError;
class ProcessingError extends ApiError {
    constructor(message) {
        super(message, 500);
        this.name = 'ProcessingError';
    }
}
exports.ProcessingError = ProcessingError;
class SessionError extends ApiError {
    constructor(message) {
        super(message, 400);
        this.name = 'SessionError';
    }
}
exports.SessionError = SessionError;
const errorHandler = (err, req, res, next) => {
    console.error(`Error occurred: ${err.message}`, {
        url: req.url,
        method: req.method,
        timestamp: new Date().toISOString(),
        stack: err.stack
    });
    let error = { ...err };
    error.message = err.message;
    if (err.name === 'CastError') {
        const message = 'Resource not found';
        error = new ApiError(message, 404);
    }
    if (err.code === 11000) {
        const message = 'Duplicate field value entered';
        error = new ApiError(message, 400);
    }
    if (err.name === 'ValidationError' && err.errors) {
        const message = Object.values(err.errors)
            .map((val) => val.message)
            .join(', ');
        error = new ApiError(message, 400);
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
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
    res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || 'Server Internal Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=errorHandler.js.map