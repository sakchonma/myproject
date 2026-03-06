import { Document } from "mongoose";
export interface RefreshToken extends Document {
    profile: string[];
    token: String;
    expires: Number;
    created: Date;
    createdByIp: String;
    revoked: number;
    revokedByIp: String;
    replacedByToken: String;
    isExpired: boolean;
    isActive: boolean;
}
