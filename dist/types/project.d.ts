import { Schema, Types, ObjectId } from "mongoose";
export interface IDetailProject {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    name?: string;
    nameToken?: string;
    ipAddress?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IProjectLike {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IProjectFollow {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IProjectList {
    tags?: string;
    page?: number;
    limit?: number;
    sort?: string;
    type?: string;
    name?: string;
    nameToken?: string;
    sortAsc?: boolean;
    onChain?: string;
    statusProject?: string;
    isFreeToPlay?: boolean;
}
export interface IQuery {
    tags?: any;
    page?: number;
    sort?: string;
    address?: string;
    active?: boolean;
    name?: any;
    nameToken?: any;
    $or?: any;
    onChain?: string;
    statusProject?: string;
    isFreeToPlay?: boolean;
}
export interface IQueryContest {
    endTimeAt?: any;
    startTimeAt?: any;
    active?: boolean;
    type?: string;
}
export interface IHighlight {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    index?: number;
}
export interface IHighlightSwap {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    index?: number;
}
export interface IHighlightList {
    page?: number;
    limit?: number;
    sort?: string;
}
export interface IProjectActive {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    active?: boolean;
    address?: string;
}
export interface IProjectListFollow {
    profileId?: string;
    address?: string;
    page?: number;
    limit?: number;
    tags?: string;
}
