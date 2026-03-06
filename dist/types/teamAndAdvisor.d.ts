import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateTeamAndAdvisor {
    address?: String;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: String;
    profileImg?: String;
    position?: String;
    contacts?: Array<IContacts>;
    statusApprove?: String;
    index?: Number;
}
export interface IUpdateTeamAndAdvisor {
    teamAndAdvisorId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
    name?: String;
    profileImg?: String;
    position?: String;
    contacts?: Array<IContacts>;
    statusApprove?: String;
    index?: Number;
}
export interface ITeamAndAdvisorTempList {
    page?: number;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    limit?: number;
    sort?: String;
    address?: String;
}
export interface ITeamAndAdvisorList {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    limit?: number;
    sort?: String;
}
export interface IQuery {
    project?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: string;
    limit?: number;
}
export interface IQueryListTemp {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: string;
    projectTemp?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IDeleteTeamAndAdvisor {
    teamAndAdvisorId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
    wantDelete?: Boolean;
}
export interface IApprove {
    statusApprove?: Array<string>;
    arrayTeamAndAdvisorId?: Array<ITeamAndAdvisor>;
    text?: string;
}
export interface ITeamAndAdvisor {
    _id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ITeamAndAdvisorSwap {
    listTeamAndAdvisor: Array<ITeamAndAdvisorSwapArray>;
}
export interface ITeamAndAdvisorSwapArray {
    teamAndAdvisorId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    index?: number;
}
export interface IContacts {
    socialType?: String;
    url?: String;
}
