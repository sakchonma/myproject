import { IDetailBlog, IListBlog, ILikeBlog, IShareBlog, IDislikeBlog, IReportBlog, IListBlogTrending, IListHighlightBlog, IListRelatedBlog, IUpdateBlogContract, IUpdateIsPublishBlog } from "../../types/blog";
declare const detailBlog: (data: IDetailBlog) => Promise<{
    data: any;
}>;
declare const listBlog: (data: IListBlog) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
declare const likeBlog: (data: ILikeBlog) => Promise<{
    data: {
        blogId: any;
        statusLike: boolean;
        address: string;
        like: any;
    };
}>;
declare const dislikeBlog: (data: IDislikeBlog) => Promise<{
    data: {
        blogId: any;
        statusDislike: boolean;
        address: string;
        dislike: any;
    };
}>;
declare const shareBlog: (data: IShareBlog) => Promise<{
    data: {
        blogId: any;
        address: string;
        share: any;
    };
}>;
declare const reportBlog: (data: IReportBlog) => Promise<{
    data: {
        blogId: any;
        reportMessage: any;
    };
}>;
declare const listBlogTrending: (data: IListBlogTrending) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listHighlightBlog: (data: IListHighlightBlog) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listRelatedBlog: (data: IListRelatedBlog) => Promise<{
    data: any[];
}>;
declare const updateBlogContract: (data: IUpdateBlogContract) => Promise<{
    data: {
        _id: any;
        blogContractId: any;
        isPublish: any;
        publishedAt: number;
    };
}>;
declare const updateIsPublishBlog: (data: IUpdateIsPublishBlog) => Promise<{
    data: {
        _id: any;
        isPublish: any;
        publishedAt: number;
    };
}>;
declare const listLikedBlog: (data: IListBlog) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listPurchaseBlog: (data: IListBlog) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const refreshBlogPrice: (data: IUpdateBlogContract) => Promise<{
    data: {
        _id: any;
        blogContractId: any;
        blogPrice: any;
    };
}>;
export { detailBlog, listBlog, likeBlog, dislikeBlog, shareBlog, reportBlog, listBlogTrending, listHighlightBlog, listRelatedBlog, updateBlogContract, updateIsPublishBlog, listLikedBlog, listPurchaseBlog, refreshBlogPrice };
