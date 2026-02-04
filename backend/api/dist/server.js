"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sessionManager = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const multer_1 = __importDefault(require("multer"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const SessionManager_1 = require("./services/SessionManager");
const errorHandler_1 = require("./middleware/errorHandler");
const requestValidator_1 = require("./middleware/requestValidator");
const listenController_1 = require("./controllers/listenController");
const respondController_1 = require("./controllers/respondController");
const speakController_1 = require("./controllers/speakController");
const app = (0, express_1.default)();
exports.app = app;
const PORT = process.env.PORT || 3000;
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
    credentials: true
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
const upload = (0, multer_1.default)({
    dest: 'uploads/',
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('audio/') ||
            file.originalname.endsWith('.wav') ||
            file.originalname.endsWith('.mp3') ||
            file.originalname.endsWith('.m4a') ||
            file.originalname.endsWith('.ogg')) {
            cb(null, true);
        }
        else {
            cb(null, false);
        }
    }
});
const sessionManager = new SessionManager_1.SessionManager();
exports.sessionManager = sessionManager;
app.locals.sessionManager = sessionManager;
app.post('/listen', upload.any(), (req, res) => {
    (0, listenController_1.listenController)(req, res, sessionManager);
});
app.post('/respond', (0, requestValidator_1.requestValidator)(['sessionId', 'input']), (req, res) => {
    (0, respondController_1.respondController)(req, res, sessionManager);
});
app.post('/speak', (0, requestValidator_1.requestValidator)(['text']), (req, res) => {
    (0, speakController_1.speakController)(req, res, sessionManager);
});
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});
app.use(errorHandler_1.errorHandler);
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        path: req.originalUrl
    });
});
app.listen(PORT, () => {
    console.log(`Humanoid Robot API server is running on port ${PORT}`);
    console.log(`Health check available at http://localhost:${PORT}/health`);
});
//# sourceMappingURL=server.js.map