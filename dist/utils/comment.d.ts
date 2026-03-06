import { IProjectCommentUtilsFunc, IFuncCheckCommentByIdProfile, ICheckIdVoteAndProjectId, IFuncCheckUserLike, IFuncCheckUserDislike, ICountLike, ICountDislike, IFuncCheckUserReport, IProjectCommentBan } from "../types/comment";
export declare const funcCheckProjectById: (data: IProjectCommentUtilsFunc) => Promise<any>;
export declare const funcCheckCommentById: (data: IProjectCommentBan) => Promise<any>;
export declare const funcCheckCommentByIdProfile: (data: IFuncCheckCommentByIdProfile) => Promise<boolean>;
export declare const funcFindCommentLikeAndReport: (data: IProjectCommentUtilsFunc) => Promise<{
    likeCount: any;
    reportCount: any;
    like: any;
    report: any;
}>;
export declare const funcFindCommentDislikeAndReport: (data: IProjectCommentUtilsFunc) => Promise<{
    dislikeCount: any;
    reportCount: any;
    dislike: any;
    report: any;
}>;
export declare const funcCheckIdVoteAndProjectId: (data: ICheckIdVoteAndProjectId) => Promise<any>;
export declare const calSkip: (page: any, size: any) => number;
export declare const calPage: (count: any, size: any) => number;
export declare const funcCheckUserLike: (data: IFuncCheckUserLike) => Promise<any>;
export declare const funcCheckUserDislike: (data: IFuncCheckUserDislike) => Promise<any>;
export declare const funcCheckUserReport: (data: IFuncCheckUserReport) => Promise<any>;
export declare const funCountLikeAndReport: (data: ICountLike, likeCount: any) => any;
export declare const funcCountDislikeAndReport: (data: ICountDislike, dislikeCount: any) => any;
export declare const returnData: (dataComment: any) => {
    _id: any;
    likeCount: any;
    dislikeCount: any;
    reportCount: any;
    active: any;
    createdAt: number;
    updatedAt: number;
    votingContest: any;
    project: any;
    profile: any;
    comment: any;
};
export declare const setCommentResponse: (data: any) => any[];
export declare const commentListResp: (data: any, userId?: any) => any[];
