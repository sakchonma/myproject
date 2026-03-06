import { NextFunction, Request, Response } from "express";
declare const AuthSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ProfileListSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const Auth: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const RefreshToken: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ProfileList: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const Logout: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { AuthSchema, ProfileListSchema, Auth, RefreshToken, ProfileList, Logout };
