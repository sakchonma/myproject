import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateRoadmap {
    userId?: String;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    header?: String;
    title?: String;
    description?: String;
    index?: Number;
    isSuccess?: Boolean;
    startDate?: String;
    statusApprove?: String;
}
export interface IUpdateRoadmap {
    roadmapId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: String;
    header?: String;
    title?: String;
    description?: String;
    index?: Number;
    isSuccess?: Boolean;
    startDate?: String;
    statusApprove?: String;
}
export interface IRoadmapTempList {
    userId?: String;
    page?: number;
    sort?: string;
    limit?: number;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IQueryTemp {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: string;
    projectTemp?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IRoadmapList {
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
    arrayRoadmapId?: Array<IRoadmap>;
    text?: string;
}
export interface IRoadmap {
    _id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IDeleteRoadmap {
    roadmapId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: String;
    wantDelete?: Boolean;
}
export interface IRoadmapSwap {
    listRoadmap: Array<IRoadmapSwapArray>;
}
export interface IRoadmapSwapArray {
    roadmapId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    index?: number;
}
