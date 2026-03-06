import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateArticle {
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    title?: string;
    detail?: string;
    link?: string;
    startDate?: string;
    statusApprove?: string;
    index?: string;
    imageUrl?: String;
}
export interface IUpdateArticle {
    articleId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    title?: string;
    detail?: string;
    link?: string;
    startDate?: string;
    statusApprove?: string;
    index?: string;
    imageUrl?: string;
}
export interface IAriticleTempList {
    page?: number;
    sort?: string;
    limit?: number;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
}
export interface IQueryTemp {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: string;
    projectTemp?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IArticleList {
    page?: number;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    limit?: number;
}
export interface IQuery {
    page?: number;
    sort?: string;
    project?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IApprove {
    statusApprove?: Array<string>;
    arrayArticleId?: Array<IArticle>;
    text?: string;
}
export interface IArticle {
    _id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IDeleteArticle {
    articleId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    wantDelete?: boolean;
}
export interface IArticleSwap {
    listArticle: Array<IArticleSwapArray>;
}
export interface IArticleSwapArray {
    articleId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    index?: number;
}
