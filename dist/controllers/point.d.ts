import { NextFunction, Request, Response } from "express";
declare const ListPointHistorySchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListPointHistory: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListPointHistorySchema, ListPointHistory, };
