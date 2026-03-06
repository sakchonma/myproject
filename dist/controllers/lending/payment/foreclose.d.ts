import { NextFunction, Request, Response } from "express";
declare const ForecloseSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const Foreclose: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ForecloseSchema, Foreclose };
