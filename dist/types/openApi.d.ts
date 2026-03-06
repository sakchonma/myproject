import { ObjectId, Schema, Types } from "mongoose";
export interface IRegisterOpenApi {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    idVerify?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    verifyCode?: string;
    email?: string;
    callBack?: string;
}
export interface ISendMailVerifyCode {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IDetailRegisterKey {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    feature?: string;
}
export interface IRegenerateKey {
    openApiId?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ISendMailVerifyCodeRegenerate {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IGenerateKey {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    featureId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    callBack?: string;
}
export interface IUpdateKey {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    openApiId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    callBack?: string;
}
