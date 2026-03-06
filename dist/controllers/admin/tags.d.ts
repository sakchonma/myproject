import { NextFunction, Request, Response } from "express";
declare const TagCreateSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const TagCreate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const TagUpdateSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const TagUpdate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const TagListSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const GetListTag: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const DeleteTag: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { TagCreateSchema, TagCreate, TagUpdateSchema, TagUpdate, TagListSchema, GetListTag, DeleteTag };
