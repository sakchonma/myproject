import { NextFunction, Request, Response } from "express";
declare const ListDocument: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const DetailDocumentTopic: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListDocument, DetailDocumentTopic, };
