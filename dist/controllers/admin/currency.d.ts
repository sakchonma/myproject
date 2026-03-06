import { NextFunction, Request, Response } from "express";
declare const CreateCurrencySchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateCurrency: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListCurrencySchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListCurrency: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UpdateCurrencySchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateCurrency: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const DeleteCurrency: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateCurrency, CreateCurrencySchema, ListCurrency, ListCurrencySchema, UpdateCurrency, UpdateCurrencySchema, DeleteCurrency, };
