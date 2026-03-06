import { NextFunction, Request, Response } from "express";
declare const ListHistoryProjectSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListHistoryProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListHistoryProjectSchema, ListHistoryProject, };
