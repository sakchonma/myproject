import { NextFunction, Request, Response } from "express";
declare const PayInterestSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const PayInterest: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { PayInterestSchema, PayInterest };
