import { NextFunction, Request, Response } from "express";
declare const ListHolderSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListTokenHolder: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListHolderWhalesSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListHolderWhales: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListHolderSchema, ListTokenHolder, ListHolderWhalesSchema, ListHolderWhales };
