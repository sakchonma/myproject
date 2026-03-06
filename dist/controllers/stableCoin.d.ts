import { NextFunction, Request, Response } from "express";
declare const GetStableCoinByChain: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { GetStableCoinByChain, };
