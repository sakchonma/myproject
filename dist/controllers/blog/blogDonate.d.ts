import { NextFunction, Request, Response } from "express";
declare const BlogDonateCreateSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const BlogDonateCreate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const GetDetailDonate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { BlogDonateCreateSchema, BlogDonateCreate, GetDetailDonate };
