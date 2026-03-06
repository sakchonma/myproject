import { NextFunction, Request, Response } from "express";
declare const DetailCondition: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { DetailCondition };
