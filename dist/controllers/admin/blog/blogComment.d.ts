import { NextFunction, Request, Response } from "express";
declare const BanBlogCommentSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const BanBlogComment: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListReportBlogCommentSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListReportBlogComment: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { BanBlogCommentSchema, BanBlogComment, ListReportBlogCommentSchema, ListReportBlogComment };
