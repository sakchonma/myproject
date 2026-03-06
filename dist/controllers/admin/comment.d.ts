import { NextFunction, Request, Response } from "express";
declare const CommentListSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CommentListReportSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const AdminBanSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CommentList: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const AdminCommentBan: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const CommentListReport: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CommentListSchema, CommentList, AdminBanSchema, AdminCommentBan, CommentListReportSchema, CommentListReport };
