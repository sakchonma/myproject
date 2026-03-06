import { NextFunction, Request, Response } from "express";
declare const CreateLootBoxSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateLootBox: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateLootBox, CreateLootBoxSchema };
