import { Schema, Types, ObjectId } from "mongoose";
export interface IVotingContestList {
    page?: number;
    type?: string;
    limit?: number;
}
export interface IQuery {
    page?: number;
    sort?: string;
    project?: Array<string>;
    type?: string;
    startTimeAt?: any;
    endTimeAt?: any;
}
export interface IVotingContestPull {
    packageId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    votingContestId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
}
export interface IProjectByIdAndProfile {
    profileId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IUpDateVotingContestById {
    isUpdate?: boolean;
    projectIdAndProfile?: IProjectByIdAndProfile;
    data?: IVotingContestPull;
    price: number;
}
export interface IDeleteVotingContestById {
    isUpdate?: boolean;
    projectIdAndProfile?: IProjectByIdAndProfile;
    data?: IVotingContestPull;
}
export interface IVotingContest {
    project?: string;
    type?: string;
}
export interface IVotingContestByProjectId {
    page?: number;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    limit?: number;
}
export interface IVotingContestByAddressOwner {
    page?: number;
    address?: string;
    limit?: number;
}
export interface IQueryProject {
    page?: number;
    sort?: string;
    project?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    type?: string;
    active?: boolean;
    startTimeAt?: any;
    endTimeAt?: any;
}
export interface IQueryByAddress {
    page?: number;
    sort?: string;
    address?: string;
    type?: string;
    active?: boolean;
}
export interface IUpdateVotingContest {
    contestId?: string;
    startDate?: number;
    endDate?: number;
}
