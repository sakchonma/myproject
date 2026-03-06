import { IFollowBlog, IFollowBlogList } from "../../types/blogFollow";
declare const blogFollow: (data: IFollowBlog) => Promise<{
    data: {
        blogId: string;
        statusFollow: boolean;
    };
}>;
declare const blogFollowList: (data: IFollowBlogList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
export { blogFollow, blogFollowList };
