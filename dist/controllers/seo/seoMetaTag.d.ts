import { NextFunction, Request, Response } from "express";
declare const DetailSeoMetaTagSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const DetailSeoMetaTag: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { DetailSeoMetaTagSchema, DetailSeoMetaTag };
