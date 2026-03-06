import { ObjectId, Schema, Types } from "mongoose";
export interface ICreatTag {
    name?: string;
    address?: string;
}
export interface IUpdateTag {
    tag?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    active?: boolean;
}
export interface IGetDataTag {
    page?: number;
    limit?: number;
    sort?: string;
    active?: boolean;
    name?: string;
}
export interface IQueryGetDataTag {
    name?: any;
    active?: boolean;
}
export interface IDeleteTag {
    tag?: string;
}
export interface IGetTagActive {
    name?: string;
    sort?: string;
}
export interface IQueryGetTagActive {
    name?: any;
    active?: boolean;
}
export interface ILitTopTagBlog {
    limit?: number;
}
