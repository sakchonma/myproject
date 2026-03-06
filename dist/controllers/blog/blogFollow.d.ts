import { NextFunction, Request, Response } from "express";
declare const BlogFollowSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const BlogFollow: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const BlogFollowListSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const BlogFollowList: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { BlogFollowSchema, BlogFollow, BlogFollowListSchema, BlogFollowList };
