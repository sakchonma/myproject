import { ObjectId, Schema, Types } from "mongoose";
export interface IVoteCreat {
    votingContestId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    tokenAnalyze?: number;
    roadmap?: number;
    marketing?: number;
    paper?: number;
    social?: number;
    prodWeb?: number;
    devAdvisor?: number;
    userVolume?: number;
}
export interface IListUser {
    userType?: string;
    page?: number;
    limit?: number;
    project?: string;
}
export interface IGetVoteProject {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListUserProject {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IQueryVote {
    tags?: any;
    project?: any;
    isVerifyJudges?: any;
    page?: number;
    sort?: string;
}
export interface IQueryProfile {
    path?: any;
    select?: any;
}
export interface IListReward {
    address?: string;
}
export interface IWithdrawReward {
    address?: string;
    votingContestId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListRewardHistory {
    address?: string;
    page?: number;
    sort?: string;
    limit?: number;
}
export interface IQueryRewardHistory {
    profileId?: string;
    sort?: Object;
    skip?: number;
    limit?: number;
}
export interface IDetailRewardHistory {
    address?: string;
    votingContestId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
