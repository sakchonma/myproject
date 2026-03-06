import { NextFunction, Request, Response } from "express";
declare const ListHistoryAgreementSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListHistoryAgreement: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListHistoryAgreementSchema, ListHistoryAgreement };
