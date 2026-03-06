import { NextFunction, Request, Response } from "express";
declare const ListInvestorProjectSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListInvestorProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const DetailInvestorProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListInvestorProjectSchema, ListInvestorProject, DetailInvestorProject };
