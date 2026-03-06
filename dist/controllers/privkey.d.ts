import { NextFunction, Request, Response } from "express";
declare const CreateKeySchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateKey: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListKey: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const SetStatusSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const SetStatus: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateKey, CreateKeySchema, ListKey, SetStatusSchema, SetStatus };
