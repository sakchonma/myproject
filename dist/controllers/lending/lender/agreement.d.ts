import { NextFunction, Request, Response } from "express";
declare const DetailAgreement: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListAgreementSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListAgreement: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { DetailAgreement, ListAgreementSchema, ListAgreement };
