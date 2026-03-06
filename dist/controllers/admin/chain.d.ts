import { NextFunction, Request, Response } from "express";
declare const CreateChainSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateChain: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListChainSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListChain: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const SetActiveChainSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const SetActiveChain: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateChainSchema, CreateChain, ListChainSchema, ListChain, SetActiveChainSchema, SetActiveChain };
