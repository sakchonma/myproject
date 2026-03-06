import { Schema, Types, ObjectId } from "mongoose";
export interface ICreatePartner {
    address?: string;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    urlContract?: string;
    logo?: string;
    statusApprove?: string;
    index?: Number;
}
export interface IUpdatePartner {
    partnerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    name?: string;
    urlContract?: string;
    logo?: string;
    statusApprove?: string;
    index?: Number;
}
export interface IPartnerTempList {
    page?: number;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    limit?: number;
    sort?: string;
    address?: string;
}
export interface IPartnerList {
    page?: number;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    limit?: number;
}
export interface IQueryTemp {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: string;
    projectTemp?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IQuery {
    page?: number;
    sort?: string;
    project?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IApprove {
    statusApprove?: Array<string>;
    arrayPartnerId?: Array<IPartner>;
    text?: string;
}
export interface IPartner {
    _id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IDeletePartner {
    partnerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    wantDelete?: Boolean;
}
export interface IPartnerSwap {
    listPartner: Array<IPartnerSwapArray>;
}
export interface IPartnerSwapArray {
    partnerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    index?: number;
}
