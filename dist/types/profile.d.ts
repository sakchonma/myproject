import { Schema, Types, ObjectId } from "mongoose";
export interface IProfile {
    address?: String;
    name?: String;
    image?: String;
    email?: String;
    ipAddress?: String;
    isVerify?: Boolean;
    role?: String;
    level?: Number;
    banned?: Number;
}
export interface ICreateProfile {
    signature?: String;
    address?: String;
    name?: String;
    image?: String;
    email?: String;
    ipAddress?: String;
    idVerify?: String;
    verifyCode?: String;
    role?: String;
    level?: Number;
}
export interface IVerifyJudges {
    address?: String;
    firstName?: String;
    lastName?: String;
    citizenPhoto?: String;
    phone?: String;
    verifyCodeJudgesId?: String;
    linkIn?: String;
    imageLinkin?: String;
}
export interface IToken {
    token?: String;
    ipAddress?: String;
}
export interface IAuth {
    address?: String;
    signature?: String;
    ipAddress?: String;
}
export interface IVerifyEmail {
    address?: String;
    email?: String;
}
export interface IAuthAdmin {
    address?: String;
    password?: String;
    ipAddress?: String;
    userAgent?: Object;
}
export interface IUpdateJudgesProfile {
    judgesId?: String;
    firstName?: String;
    lastName?: String;
    citizenPhoto?: String;
    verifyJudgesPhoto?: String;
    phone?: String;
    linkIn?: String;
    imageLinkin?: String;
    address?: String;
}
export interface IProfileUserAdminList {
    active?: boolean;
    level?: number;
    role?: string;
    isVerify?: boolean;
    page?: number;
    sort?: string;
    limit?: number;
}
export interface IPaginateProfileList {
    active?: boolean;
    level?: number;
    role?: string;
    isVerify?: boolean;
}
export interface IFilterAddressByEmail {
    email?: string;
    address?: string;
    userId?: string;
}
export interface IUpdateProfile {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    image?: string;
    role?: string;
}
