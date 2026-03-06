import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateBlogProject {
    address?: String;
    title?: String;
    detail?: String;
    tags?: Array<String>;
    index?: number;
    imageUrl?: String;
}
export interface IUpdateBlogProject {
    blogProjectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
    title?: String;
    detail?: String;
    tags?: Array<String>;
    active?: boolean;
    index?: number;
    imageUrl?: String;
}
export interface IDeleteBlogProject {
    blogProjectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
}
export interface IBlogProjectList {
    page?: number;
    limit?: number;
    sort?: string;
    address?: String;
}
export interface IQueryListBlogProject {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    title?: String;
    active?: boolean;
    page?: number;
    sort?: string;
}
