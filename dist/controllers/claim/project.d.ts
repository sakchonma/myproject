import { NextFunction, Request, Response } from "express";
declare const CreateKYCSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateKYC: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ClaimProjectSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ClaimProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const VerifyProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const SendMailVerifySchema: (req: Request, res: Response, next: NextFunction) => void;
declare const SendMailVerify: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateKYCSchema, CreateKYC, ClaimProject, ClaimProjectSchema, VerifyProject, SendMailVerify, SendMailVerifySchema };
