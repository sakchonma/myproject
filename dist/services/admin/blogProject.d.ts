import { ICreateBlogProject, IUpdateBlogProject, IDeleteBlogProject, IBlogProjectList } from "../../types/blogProject";
declare const createBlogProject: (data: ICreateBlogProject) => Promise<{
    data: {
        _id: any;
        title: any;
        detail: any;
        tags: any;
        index: any;
        imageUrl: any;
    };
}>;
declare const updateBlogProject: (data: IUpdateBlogProject) => Promise<{
    data: {
        _id: any;
        title: any;
        detail: any;
        tags: any;
        active: boolean;
        index: any;
        imageUrl: any;
    };
}>;
declare const deleteBlogProject: (data: IDeleteBlogProject) => Promise<{
    data: {
        _id: any;
        title: any;
        detail: any;
        tags: any;
        index: any;
        imageUrl: any;
    };
}>;
declare const listBlogProject: (data: IBlogProjectList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailBlogProject: (id: string, address: string) => Promise<{
    data: {
        _id: any;
        title: any;
        detail: any;
        tags: any;
        index: any;
        imageUrl: any;
    };
}>;
export { createBlogProject, updateBlogProject, deleteBlogProject, listBlogProject, detailBlogProject };
