import { NextFunction, Request, Response } from "express";
declare const GetTagListSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const GetTagList: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const GetListTopTagSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const GetListTopTag: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { GetTagList, GetTagListSchema, GetListTopTagSchema, GetListTopTag };
