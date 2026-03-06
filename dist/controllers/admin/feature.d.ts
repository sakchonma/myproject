import { NextFunction, Request, Response } from "express";
declare const ListFeatureSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListFeature: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const CreateFeatureSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateFeature: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UpdateFeatureSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateFeature: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListFeatureSchema, ListFeature, CreateFeatureSchema, CreateFeature, UpdateFeatureSchema, UpdateFeature };
