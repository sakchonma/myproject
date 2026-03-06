import { NextFunction, Request, Response } from "express";
declare const FullRepaymentSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const FullRepayment: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { FullRepaymentSchema, FullRepayment };
