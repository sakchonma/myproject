import { NextFunction, Request, Response } from "express";
declare const ListPartnerSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListPartner: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ApprovePartnerSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ApprovePartner: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const PartnerSwapSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const PartnerSwap: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListPartnerSchema, ListPartner, ApprovePartnerSchema, ApprovePartner, PartnerSwapSchema, PartnerSwap };
