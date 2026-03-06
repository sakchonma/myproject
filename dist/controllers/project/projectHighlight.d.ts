import { NextFunction, Request, Response } from "express";
declare const ListHighlightSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListHighlight: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListHighlightSchema, ListHighlight, };
