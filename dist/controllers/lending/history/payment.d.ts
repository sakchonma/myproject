import { NextFunction, Request, Response } from "express";
declare const ListHistoryPaymentSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListHistoryPayment: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListHistoryPaymentSchema, ListHistoryPayment };
