import { NextFunction, Request, Response } from "express";
declare const UpdateTimeSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateTime: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { UpdateTimeSchema, UpdateTime };
