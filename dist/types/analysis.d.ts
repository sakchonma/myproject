import { Schema, Types, ObjectId } from "mongoose";
export interface IMarketing {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
}
export interface ITransactionOwnerList {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    day?: number;
    address?: String;
}
export interface ICheckProjectAndProjectTemp {
    project?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectTemp?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IOwnerAnalysis {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IOwnerAvgScore {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    limit?: number;
    sort?: string;
    type?: string;
}
export interface IProjectRanking {
    reportDate?: number;
    address?: string;
    page?: number;
    sort?: string;
    limit?: number;
}
