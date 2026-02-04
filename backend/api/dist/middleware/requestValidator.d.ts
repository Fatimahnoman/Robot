import { Request, Response, NextFunction } from 'express';
export declare const requestValidator: (requiredFields: string[]) => (req: Request, res: Response, next: NextFunction) => void;
export declare const validateAudioUpload: (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=requestValidator.d.ts.map