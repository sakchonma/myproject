import { NextFunction, Request, Response } from "express";
declare const CreateInvestorInfoSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateInvestorInfo: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UpdateInvestorInfoSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateInvestorInfo: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const DetailInvestorInfo: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateInvestorInfoSchema, CreateInvestorInfo, UpdateInvestorInfoSchema, UpdateInvestorInfo, DetailInvestorInfo };
