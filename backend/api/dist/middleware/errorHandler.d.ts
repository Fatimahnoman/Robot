import { Request, Response, NextFunction } from 'express';
export declare class ApiError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message: string, statusCode: number);
}
export declare class ValidationError extends ApiError {
    constructor(message: string);
}
export declare class ProcessingError extends ApiError {
    constructor(message: string);
}
export declare class SessionError extends ApiError {
    constructor(message: string);
}
export declare const errorHandler: (err: Error, req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=errorHandler.d.ts.map