import { Schema, Types, ObjectId } from "mongoose";
export interface IDetailBlog {
    blogId?: string;
    address?: string;
    ipAddress?: string;
}
export interface IListBlog {
    blogTempId?: string;
    address?: string;
    sort?: string;
    page?: number;
    limit?: number;
    title?: string;
    type?: any;
    tagId?: any;
    sortAsc?: boolean;
}
export interface IQueryBlog {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: string;
    limit?: number;
    title?: any;
    type?: any;
    active?: boolean;
    isBan?: boolean;
    isDelete?: boolean;
    isHighlight?: boolean;
    tag?: any;
    isPublish?: boolean;
}
export interface ILikeBlog {
    blogId?: string;
    address?: string;
}
export interface IShareBlog {
    blogId?: string;
    social?: string;
    address?: string;
    ipAddress?: string;
}
export interface IDislikeBlog {
    blogId?: string;
    address?: string;
}
export interface IDeleteBlog {
    blogId?: string;
    address?: string;
}
export interface IBanBlog {
    blogId?: string;
    isBan?: boolean;
    address?: string;
}
export interface IReportBlog {
    blogId?: string;
    reportMessage?: string;
    address?: string;
}
export interface IListReportBlog {
    page?: number;
    limit?: number;
}
export interface IListBlogTrending {
    address?: string;
    sort?: string;
    page?: number;
    limit?: number;
    previousDay?: number;
}
export interface IListHighlightBlog {
    address?: String;
    sort?: String;
    page?: number;
    limit?: number;
}
export interface IListRelatedBlog {
    address?: string;
    blogId?: string;
    limit?: number;
}
export interface IUpdateBlogContract {
    address?: string;
    blogId?: string;
    blogContractId?: string;
}
export interface IUpdateIsPublishBlog {
    address?: string;
    blogId?: string;
}
export interface IUpdateBlogPrice {
    blogId?: string;
}
export interface IUpdateDonateFeeRate {
    donateFeeRate?: number;
    userId?: string;
}
export interface IUpdatePayFeeRate {
    payFeeRate?: number;
    userId?: string;
}
