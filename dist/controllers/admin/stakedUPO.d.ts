import { NextFunction, Request, Response } from "express";
declare const CreateStakedSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const CreateStaked: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UpdateStakedSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateStaked: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UpdateFromContractSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateDepositFromContract: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { CreateStakedSchema, CreateStaked, UpdateStakedSchema, UpdateStaked, UpdateDepositFromContract, UpdateFromContractSchema };
