import { NextFunction, Request, Response } from "express";
declare const ListClaimKYCSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListClaimKYC: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const DetailClaimKYC: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UpdateClaimKYCSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateClaimKYC: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListClaimKYC, ListClaimKYCSchema, DetailClaimKYC, UpdateClaimKYCSchema, UpdateClaimKYC };
