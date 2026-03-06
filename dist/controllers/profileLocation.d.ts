import { NextFunction, Request, Response } from "express";
declare const CreateProfileLocationSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateProfileLocation: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateProfileLocationSchema, CreateProfileLocation, };
