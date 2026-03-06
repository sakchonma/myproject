import { NextFunction, Request, Response } from "express";
declare const CreateBlogTransferSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateBlogTransfer: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UpdateBlogTransferSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateBlogTransfer: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateBlogTransferSchema, CreateBlogTransfer, UpdateBlogTransferSchema, UpdateBlogTransfer };
