import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateKYC {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    email?: string;
    project?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    linkIn?: string;
    webProject?: string;
    imageKyc?: string;
    verifyCode?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IClaimProject {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    claimId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IClaimKYCList {
    search?: string;
    statusVerify?: string;
    chainId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    limit?: number;
}
export interface IClaimKYCDetail {
    id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IUpdateClaimKYC {
    claimId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    statusVerify?: string;
}
export interface IVerifyProject {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ISendMailVerify {
    email?: string;
    address?: string;
    name?: string;
    project?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
