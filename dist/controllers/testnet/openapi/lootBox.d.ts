import { NextFunction, Request, Response } from "express";
declare const ListLootboxProjectSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListLootboxProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListLootboxProjectSchema, ListLootboxProject };
