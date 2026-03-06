import { NextFunction, Request, Response } from "express";
declare const GetFileFromS3PaginationSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const GetFileFromS3Pagination: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const GetFileFromS3: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const GetFolderSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const GetFolder: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const GetMediaSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const GetMedia: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { GetFileFromS3, GetFileFromS3Pagination, GetFileFromS3PaginationSchema, GetFolderSchema, GetFolder, GetMediaSchema, GetMedia };
