import { NextFunction, Request, Response } from "express";
declare const GetChainListDetail: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListChainListSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListChainList: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { GetChainListDetail, ListChainListSchema, ListChainList };
