import { IBlogProjectList } from "../types/blogProject";
declare const listBlogProject: (data: IBlogProjectList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailBlogProject: (id: string) => Promise<{
    data: {
        _id: any;
        title: any;
        detail: any;
        tags: any;
        index: any;
        imageUrl: any;
    };
}>;
export { listBlogProject, detailBlogProject };
