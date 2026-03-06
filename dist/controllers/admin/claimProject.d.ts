import { NextFunction, Request, Response } from "express";
declare const SendEmailClaimSchema: (req: Request, res: Response, next: NextFunction) => void;
declare const SendEmailClaim: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { SendEmailClaimSchema, SendEmailClaim, };
