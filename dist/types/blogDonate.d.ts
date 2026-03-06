import { ObjectId, Schema, Types } from "mongoose";
export interface ICreateDonate {
    address?: string;
    blogId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    amount?: number;
}
export interface IGetDonateDetail {
    blogDonateId?: string;
    address?: string;
}
