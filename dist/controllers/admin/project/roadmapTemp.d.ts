import { NextFunction, Request, Response } from "express";
declare const ListRoadmapSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListRoadmap: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ApproveRoadmapSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ApproveRoadmap: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const RoadmapSwapSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const RoadmapSwap: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListRoadmapSchema, ListRoadmap, ApproveRoadmapSchema, ApproveRoadmap, RoadmapSwapSchema, RoadmapSwap };
