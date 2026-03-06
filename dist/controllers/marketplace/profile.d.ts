import { NextFunction, Request, Response } from "express";
declare const DetailMarketPlaceProfile: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UpdateMarketPlaceProfileSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateMarketPlaceProfile: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { DetailMarketPlaceProfile, UpdateMarketPlaceProfileSchema, UpdateMarketPlaceProfile };
