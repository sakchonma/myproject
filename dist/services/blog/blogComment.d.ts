import { ICreateBlogComment, IListBlogComment, ILikeBlogComment, IDislikeBlogComment, IReportBlogComment } from "../../types/blogComment";
declare const createBlogComment: (data: ICreateBlogComment) => Promise<{
    data: {
        _id: any;
        like: any;
        dislike: any;
        likeCount: any;
        dislikeCount: any;
        report: any;
        reportCount: any;
        comment: any;
        active: any;
        createdAt: number;
        updatedAt: number;
        blog: any;
        profile: {
            _id: any;
            role: any;
            address: any;
            image: any;
            name: any;
        };
    };
}>;
declare const listBlogComment: (data: IListBlogComment) => Promise<{
    detailBlog: any;
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const likeBlogComment: (data: ILikeBlogComment) => Promise<{
    data: {
        blogCommentId: any;
        statusLike: boolean;
        address: string;
        like: any;
    };
}>;
declare const dislikeBlogComment: (data: IDislikeBlogComment) => Promise<{
    data: {
        blogCommentId: any;
        statusDislike: boolean;
        address: string;
        dislike: any;
    };
}>;
declare const reportBlogComment: (data: IReportBlogComment) => Promise<{
    data: {
        blogCommentId: any;
        statusReport: boolean;
        address: string;
        report: any;
    };
}>;
export { createBlogComment, listBlogComment, likeBlogComment, dislikeBlogComment, reportBlogComment };
