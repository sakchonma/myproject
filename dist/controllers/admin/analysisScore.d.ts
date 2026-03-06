import { NextFunction, Request, Response } from "express";
declare const CreateSystemScoreSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateSystemScore: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UpdateSystemScoreSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateSystemScore: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const DetailSystemScoreSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const DetailSystemScore: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateSystemScoreSchema, CreateSystemScore, UpdateSystemScoreSchema, UpdateSystemScore, DetailSystemScoreSchema, DetailSystemScore };
