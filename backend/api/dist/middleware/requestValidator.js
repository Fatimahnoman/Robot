"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateAudioUpload = exports.requestValidator = void 0;
const errorHandler_1 = require("./errorHandler");
const requestValidator = (requiredFields) => {
    return (req, res, next) => {
        const missingFields = [];
        for (const field of requiredFields) {
            if (!(field in req.body)) {
                missingFields.push(field);
            }
        }
        if (missingFields.length > 0) {
            return next(new errorHandler_1.ValidationError(`Missing required fields: ${missingFields.join(', ')}`));
        }
        if (req.body.sessionId) {
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            if (!uuidRegex.test(req.body.sessionId)) {
                return next(new errorHandler_1.ValidationError('Invalid session ID format'));
            }
        }
        next();
    };
};
exports.requestValidator = requestValidator;
const validateAudioUpload = (req, res, next) => {
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
        const file = req.files[0];
        if (!file) {
            return next(new errorHandler_1.ValidationError('Audio file is required'));
        }
        if (file.size > 10 * 1024 * 1024) {
            return next(new errorHandler_1.ValidationError('Audio file is too large. Maximum size is 10MB.'));
        }
        const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/m4a'];
        if (!allowedTypes.includes(file.mimetype)) {
            return next(new errorHandler_1.ValidationError(`Unsupported audio format. Supported formats: ${allowedTypes.join(', ')}`));
        }
    }
    else if (!req.body.input) {
        return next(new errorHandler_1.ValidationError('Either audio file or text input is required'));
    }
    next();
};
exports.validateAudioUpload = validateAudioUpload;
//# sourceMappingURL=requestValidator.js.map