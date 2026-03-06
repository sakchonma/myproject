import { NextFunction, Request, Response } from "express";
declare const UpdateStatusSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateStatusJudges: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const JudgesDetail: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListJudgsProfileSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListJudgsProfile: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { UpdateStatusJudges, UpdateStatusSchema, JudgesDetail, ListJudgsProfileSchema, ListJudgsProfile };
