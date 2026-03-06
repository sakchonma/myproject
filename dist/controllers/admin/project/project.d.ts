import { NextFunction, Request, Response } from "express";
declare const setActiveProjectSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const setActiveProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const setActiveAllProject: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { setActiveProjectSchema, setActiveProject, setActiveAllProject };
