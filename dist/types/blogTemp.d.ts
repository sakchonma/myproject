import { String } from "aws-sdk/clients/appstream";
import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateBlog {
    address?: string;
    title?: string;
    body?: string;
    type?: Array<String>;
    active?: boolean;
    countChar?: Number;
    statusApprove?: string;
    tag?: Array<ObjectId>;
    newTag?: Array<String>;
    image?: string;
    shortDescription?: string;
    userAccount?: string;
    shortBody?: string;
    isPaidType?: boolean;
    blogPrice?: number;
}
export interface IUpdateBlog {
    blogTempId?: string;
    address?: string;
    title?: string;
    body?: string;
    type?: Array<String>;
    countChar?: number;
    statusApprove?: String;
    tag?: Array<ObjectId>;
    image?: string;
    shortDescription?: string;
    shortBody?: string;
    isPaidType?: boolean;
    userAccount?: string;
    blogPrice?: number;
}
export interface IDeleteBlog {
    blogTempId?: String;
    address?: String;
}
export interface IDetailBlog {
    blogTempId?: String;
    address?: String;
}
export interface IListOwnerBlog {
    blogTempId?: String;
    address?: String;
    sort?: String;
    page?: number;
    limit?: number;
    title?: String;
    shortDescription?: String;
    type?: any;
    statusApprove?: any;
}
export interface IQueryOwnerBlog {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: String;
    limit?: number;
    title?: any;
    shortDescription?: any;
    statusApprove?: any;
    type?: any;
    isDelete?: boolean;
    active?: boolean;
    isBan?: boolean;
    $or?: any;
    representative?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IUpdateStatusBlog {
    blogTemp?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    status?: string;
    text?: string;
    statusBlog?: string;
}
export interface IListDonateBlog {
    blogTempId?: String;
    address?: String;
}
export interface IBlogEvent {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    blogTemp?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    blog?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    action?: string;
    status?: string;
    event?: string;
    text?: string;
    blogComment?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    statusBlog?: string;
}
export interface IDeleteBlog {
    blogTempId?: String;
    address?: String;
}
export interface IBanBlog {
    blogTempId?: String;
    isBan?: boolean;
    address?: String;
}
export interface IHighlightBlog {
    blogTempId?: String;
}
export interface IListRewardBlog {
    blogTempId?: String;
    address?: String;
}
export interface IClaimBlogTempReward {
    address?: String;
    blogTempId?: String;
}
export interface IClaimFollowReward {
    address?: String;
}
export interface IGetFollowReward {
    address?: String;
}
export interface IListRepresentativeBlog {
    ownerId?: string;
    blogTempId?: string;
    address?: string;
    sort?: string;
    page?: number;
    limit?: number;
    title?: string;
    shortDescription?: string;
    type?: any;
    statusApprove?: any;
}
export interface IListMyEditor {
    address?: string;
    sort?: string;
    page?: number;
    limit?: number;
    editorNameOrEmail?: any;
}
export interface IListMyEditorBlog {
    address?: string;
    sort?: string;
    page?: number;
    limit?: number;
    representativeId?: string;
}
export interface IListMyOwner {
    address?: string;
    sort?: string;
    page?: number;
    limit?: number;
    ownerNameOrEmail?: any;
}
export interface IListMyOwnerBlog {
    address?: string;
    sort?: string;
    page?: number;
    limit?: number;
    ownerId?: string;
}
