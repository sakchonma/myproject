import { NextFunction, Request, Response } from "express";
declare const ListEventSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListEvent: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListEventSchema, ListEvent, };
