import { NextFunction, Request, Response } from "express";
declare const UploadFileToProfiles: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UploadFileToS3: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ChangeUrlNameSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ChangeUrlName: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const MigrateAllFileFolder: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const MigrateMediaTypeAndExtension: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { UploadFileToProfiles, UploadFileToS3, ChangeUrlNameSchema, ChangeUrlName, MigrateAllFileFolder, MigrateMediaTypeAndExtension, };
