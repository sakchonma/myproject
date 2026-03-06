import { IProjectCommentCreate, IProjectCommentLike, IProjectCommentDisLike, IProjectCommentReport, IProjectCommentList } from "../types/comment";
declare const commentCreateServices: (data: IProjectCommentCreate) => Promise<{
    data: any;
}>;
declare const commentLikeServices: (data: IProjectCommentLike) => Promise<{
    data: {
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
}>;
declare const commentDisLikeServices: (data: IProjectCommentDisLike) => Promise<{
    data: {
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
}>;
declare const commentReportServices: (data: IProjectCommentReport) => Promise<{
    data: {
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
}>;
declare const commentListServices: (data: IProjectCommentList) => Promise<{
    detailProject: any;
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { commentCreateServices, commentLikeServices, commentDisLikeServices, commentReportServices, commentListServices };
