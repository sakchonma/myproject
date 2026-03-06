import { ObjectId, Schema, Types } from "mongoose";
export interface ISaveVotingContest {
    packageId?: string;
    startDate?: number;
    currentDate?: any;
}
export interface IGetDate {
    type?: string;
    startDate?: number;
    currentDate?: any;
    packageId?: string;
}
export interface ISaveVotingContestByDate {
    startDate?: number;
    endDate?: number;
    currentDate?: any;
}
export interface ICreatePackage {
    type?: string;
    title?: string;
    description?: Array<String>;
    price?: number;
    limitVote?: number;
    limitComment?: number;
    limitBanner?: number;
    isFree?: boolean;
    limitMarketingPromote?: number;
    isDownload?: boolean;
    isViewChart?: boolean;
    isOpenApi?: boolean;
}
export interface IUpdatePackage {
    packageId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    type?: string;
    title?: string;
    description?: Array<String>;
    price?: number;
    limitVote?: number;
    limitComment?: number;
    limitBanner?: number;
    isFree?: boolean;
    limitMarketingPromote?: number;
    isDownload?: boolean;
    isViewChart?: boolean;
    isOpenApi?: boolean;
}
export interface IUpdatePackageTemp {
    packageId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    type?: string;
    title?: string;
    description?: Array<String>;
    price?: number;
    limitVote?: number;
    limitComment?: number;
    limitBanner?: number;
    isFree?: boolean;
    tokenStake?: number;
    tokenVote?: number;
    tokenComment?: number;
    tokenFree?: number;
    tokenMarketing?: number;
    tokenGas?: number;
    baseRewardPerVot?: number;
    baseRewardPerComment?: number;
    adminPortion?: number;
}
export interface IDeletePackage {
    packageId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IUpdateStatusPackage {
    packageId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    active?: boolean;
}
export interface IGetPackageList {
    active?: boolean;
    isUsed?: boolean;
    page?: number;
    sort?: string;
    limit?: number;
}
export interface IPaginatePackageList {
    active?: boolean;
}
export interface ICreateVotingContestPackage {
    typeDate?: number;
    typeText?: string;
    title?: string;
    description?: Array<string>;
    price?: number;
    isFree?: boolean;
    limitVote?: number;
    limitComment?: number;
    limitBanner?: number;
    limitMarketingPromote?: number;
    isDownload?: boolean;
    isViewChart?: boolean;
    isOpenApi?: boolean;
    contest?: Array<ObjectId | Types.ObjectId | Schema.Types.ObjectId | string>;
}
