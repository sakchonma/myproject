import { NextFunction, Request, Response } from "express";
declare const ListMarketPlaceMultiChainSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListMarketPlaceMultiChain: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListMarketPlaceMultiChainSchema, ListMarketPlaceMultiChain, };
