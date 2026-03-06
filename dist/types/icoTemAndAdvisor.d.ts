import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateIcoTeamAndAdvisor {
    address?: String;
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: String;
    profileImg?: String;
    position?: String;
    contacts?: Array<IContacts>;
    statusApprove?: String;
    index?: Number;
}
export interface IUpdateIcoTeamAndAdvisor {
    icoTempTeamAndAdvisorId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
    name?: String;
    profileImg?: String;
    position?: String;
    contacts?: Array<IContacts>;
    statusApprove?: String;
    index?: Number;
}
export interface IDeleteIcoTeamAndAdvisor {
    icoTempTeamAndAdvisorId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
}
export interface IDetailIcoTeamAndAdvisor {
    icoTempTeamAndAdvisorId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
}
export interface IIcoTeamAndAdvisorTempList {
    page?: number;
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    limit?: number;
    sort?: String;
    address?: String;
}
export interface IQueryListTemp {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: string;
    icoTemp?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IApprove {
    statusApprove?: Array<string>;
    arrayIcoTeamAndAdvisorId?: Array<IIcoTeamAndAdvisor>;
    text?: string;
}
export interface IIcoTeamAndAdvisor {
    _id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IContacts {
    socialType?: String;
    url?: String;
}
export interface IUpdateStatusIcoTeamAndAdvisor {
    address?: String;
    arrayIcoTeamAndAdvisorId?: Array<string>;
    statusApprove?: Array<string>;
}
export interface IIcoTeamAndAdvisorList {
    page?: number;
    icoId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    limit?: number;
    sort?: String;
}
export interface IQueryIcoList {
    page?: number;
    sort?: string;
    ico?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
