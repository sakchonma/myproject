import { NextFunction, Request, Response } from "express";
declare const ListAgreemnetInprogressSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListAgreemnetInprogress: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const DetailAgreemnetInprogress: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListAgreemnetInprogressSchema, ListAgreemnetInprogress, DetailAgreemnetInprogress };
