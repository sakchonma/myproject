import { IUpdateStatusBlog, IListOwnerBlog, IUpdateBlog, IDeleteBlog, IBanBlog, IHighlightBlog } from "../../../types/blogTemp";
import mongoose from "mongoose";
declare const updateStatusBlog: (data: IUpdateStatusBlog) => Promise<{
    data: {
        blogTemp: any;
        blog: any;
        status: any;
        updatedAt: any;
    };
}>;
declare const detailBlogTemp: (blogTempId: string) => Promise<{
    data: {
        _id: any;
        title: any;
        body: any;
        type: any;
        tag: any;
        statusApprove: any;
        countChar: any;
        image: any;
        shortDescription: any;
        statusBlog: any;
        createdAt: number;
        profile: any;
        blog: any;
        isHighlight: any;
    };
}>;
declare const listBlogTemp: (data: IListOwnerBlog) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const updateBlogTemp: (data: IUpdateBlog) => Promise<{
    data: {
        _id: any;
        title: string;
        body: string;
        type: string[];
        countChar: number;
        statusApprove: string;
        tag: mongoose.Schema.Types.ObjectId[];
        image: string;
        shortDescription: string;
        updatedAt: number;
    };
}>;
declare const deleteBlogTemp: (data: IDeleteBlog) => Promise<{
    data: {
        _id: any;
        isDelete: boolean;
    };
}>;
declare const banBlogTemp: (data: IBanBlog) => Promise<{
    data: {
        _id: any;
        isBan: any;
    };
}>;
declare const highlightBlogTemp: (data: IHighlightBlog) => Promise<{
    data: {
        _id: any;
        isHighligt: any;
    };
}>;
export { updateStatusBlog, detailBlogTemp, listBlogTemp, updateBlogTemp, deleteBlogTemp, banBlogTemp, highlightBlogTemp };
