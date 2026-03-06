import { NextFunction, Request, Response } from "express";
declare const ListserviceCharge: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const GetServiceChargeSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const GetServiceCharge: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListserviceCharge, GetServiceCharge, GetServiceChargeSchema };
