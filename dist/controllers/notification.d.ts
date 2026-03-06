import { NextFunction, Request, Response } from "express";
declare const ListNotificationSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListNotification: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const UpdateNotificationSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const UpdateNotification: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListPreviousNotificationSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const ListPreviousNotification: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const ListTodayNotification: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { ListNotification, ListNotificationSchema, UpdateNotification, UpdateNotificationSchema, ListPreviousNotification, ListPreviousNotificationSchema, ListTodayNotification };
