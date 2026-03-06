import { ObjectId, Schema, Types } from "mongoose";
export interface ICreateInvestorEvent {
    address?: string;
    project?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    link?: string;
    description?: string;
    provider?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IUpdateInvestorEvent {
    address?: string;
    investorEvent?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    project?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    eventType?: string;
    link?: string;
    description?: string;
    provider?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    active?: boolean;
}
export interface IDetailInvestorEvent {
    event?: string;
}
export interface IListInvestorEvent {
    projectId?: string;
    eventType?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
