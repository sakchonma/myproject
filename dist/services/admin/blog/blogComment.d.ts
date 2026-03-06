import { IBanBlogComment, IListReportBlogComment } from "../../../types/blogComment";
declare const banBlogComment: (data: IBanBlogComment) => Promise<{
    data: {
        _id: any;
        active: any;
    };
}>;
declare const listReportBlogComment: (data: IListReportBlogComment) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
export { banBlogComment, listReportBlogComment };
