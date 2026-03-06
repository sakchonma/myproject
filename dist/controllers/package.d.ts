import { NextFunction, Request, Response } from "express";
declare const GetPackage: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const GetPackageOwnerSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const GetPackageOwner: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { GetPackage, GetPackageOwnerSchema, GetPackageOwner };
