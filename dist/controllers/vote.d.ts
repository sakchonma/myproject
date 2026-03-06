import { NextFunction, Request, Response } from "express";
declare const CreateVoteSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateVote: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const GetVoteAnalytics: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListUserSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListUser: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateVoteSchema, CreateVote, GetVoteAnalytics, ListUser, ListUserSchema };
