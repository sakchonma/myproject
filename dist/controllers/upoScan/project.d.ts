import { NextFunction, Request, Response } from "express";
declare const dailyListProjectSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const dailyListProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { dailyListProjectSchema, dailyListProject };
