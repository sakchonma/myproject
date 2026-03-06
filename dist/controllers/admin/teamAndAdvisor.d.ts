import { NextFunction, Request, Response } from "express";
declare const ListTeamAndAdvisorSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListTeamAndAdvisor: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const TeamAndAdvisorSwapSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const TeamAndAdvisorSwap: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ApproveTeamAndAdvisorSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ApproveTeamAndAdvisor: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListTeamAndAdvisorSchema, ListTeamAndAdvisor, TeamAndAdvisorSwapSchema, TeamAndAdvisorSwap, ApproveTeamAndAdvisorSchema, ApproveTeamAndAdvisor };
