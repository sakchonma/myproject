import { NextFunction, Request, Response } from "express";
declare const ClaimProjectSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ClaimProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ClaimProjectSchema, ClaimProject };
