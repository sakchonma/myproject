import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateBlogComment {
    address?: string;
    blogId?: string;
    comment?: string;
}
export interface IListBlogComment {
    blogId?: string;
    sort?: string;
    page?: number;
    limit?: number;
    userId?: string;
    address?: string;
    requestedAt?: number;
}
export interface IQueryBlogComment {
    _id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: string;
    limit?: number;
    active?: boolean;
}
export interface ILikeBlogComment {
    blogCommentId?: string;
    address?: string;
}
export interface IDislikeBlogComment {
    blogCommentId?: string;
    address?: string;
}
export interface IReportBlogComment {
    blogCommentId?: string;
    address?: string;
}
export interface IBanBlogComment {
    blogCommentId?: string;
    active?: boolean;
}
export interface IListReportBlogComment {
    blogId?: string;
    page?: number;
    limit?: number;
    sort?: string;
    sortBy?: number;
    active?: boolean;
}
