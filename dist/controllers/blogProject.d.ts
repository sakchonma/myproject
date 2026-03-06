import { NextFunction, Request, Response } from "express";
declare const ListBlogProjectSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListBlogProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const DetailBlogProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListBlogProjectSchema, ListBlogProject, DetailBlogProject };
