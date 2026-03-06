import { NextFunction, Request, Response } from "express";
declare const UpdateContractTournamentSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateContractTournament: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const AdminFeesWithdraw: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { UpdateContractTournament, UpdateContractTournamentSchema, AdminFeesWithdraw };
