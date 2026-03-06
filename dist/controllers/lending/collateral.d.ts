import { NextFunction, Request, Response } from "express";
declare const DetailCollateral: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListNegotiationSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListNegotiation: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListCollateralSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListCollateral: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { DetailCollateral, ListNegotiationSchema, ListNegotiation, ListCollateralSchema, ListCollateral };
