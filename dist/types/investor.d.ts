import { ObjectId, Schema, Types } from "mongoose";
export interface IInviteInvestor {
    projectId?: string;
    address?: string;
    email?: string;
}
export interface IListInvestor {
    projectId?: string;
    investorAddress?: string;
    ownerApprove?: boolean;
    name?: string;
    page?: number;
    limit?: number;
    sort?: string;
    address?: string;
}
export interface IQueryListInvestor {
    project?: string;
    name?: object;
    ownerApprove?: boolean;
    addressWallet?: string;
}
export interface IDetailInvestor {
    investorInfoId?: string;
    address?: string;
}
export interface IListInvestorEventByOwner {
    userId?: string;
    projectId?: string;
    provideId?: string;
    sortBy?: number;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IUpdateStatusInvestorProvider {
    address?: string;
    investorProviderId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    status?: string;
}
export interface IDetailInvestorEventByOwner {
    address?: string;
    event?: string;
}
export interface IApproveInvestorOwner {
    address?: string;
    project?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    investorInfo?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IPinInvestorEventOwner {
    userId?: string;
    eventId?: string;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IDetailInvestorProvider {
    investorProviderId?: string;
}
export interface IListInvestorProvider {
    projectId?: string;
    sortBy?: number;
    type?: string;
    search?: string;
    eventStatus: string;
    sort?: string;
    page: number;
    limit: number;
}
export interface IListInvestorProject {
    address?: string;
    ownerApprove?: any;
    sort?: string;
    page: number;
    limit: number;
    projectName: string;
}
export interface IContacts {
    socialType?: String;
    url?: String;
}
export interface IPinInvestorProviderOwner {
    userId?: string;
    providerId?: string;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IUpdateIsDoneInvestorProviderOwner {
    userId?: string;
    providerId?: string;
    eventId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListTeamInvestor {
    userId?: string;
}
export interface IListInvestorProviderRequest {
    investorId?: string;
    projectId?: string;
    sortBy?: number;
    search?: string;
    status?: string;
    eventStatus?: string;
    sort?: string;
    page: number;
    limit: number;
}
export interface IDetailInvestorProject {
    investorInfoId?: any;
    userId?: any;
}
