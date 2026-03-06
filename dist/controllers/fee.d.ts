import { NextFunction, Request, Response } from "express";
declare const GetFeeDetailSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const GetFeeDetail: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { GetFeeDetail, GetFeeDetailSchema };
