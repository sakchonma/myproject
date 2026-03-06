import { ICreateBlog, IUpdateBlog, IDeleteBlog, IDetailBlog, IListOwnerBlog, IListDonateBlog, IClaimBlogTempReward, IListRewardBlog, IClaimFollowReward, IGetFollowReward, IListRepresentativeBlog, IListMyEditor, IListMyEditorBlog, IListMyOwner, IListMyOwnerBlog } from "../../types/blogTemp";
import mongoose from "mongoose";
declare const createBlogTemp: (data: ICreateBlog) => Promise<{
    data: {
        _id: any;
        profile: {
            _id: any;
            role: any;
            address: any;
            image: any;
            name: any;
        };
        title: string;
        body: string;
        type: string[];
        active: boolean;
        countChar: Number;
        statusApprove: string;
        tag: any;
        image: string;
        shortDescription: string;
        shortBody: string;
        isPaidType: boolean;
        blogPrice: number;
        createdAt: number;
    };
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
        editedBy: any;
        profile: any;
        shortBody: any;
        isPaidType: boolean;
        blogPrice: number;
        updatedAt: number;
    };
}>;
declare const deleteBlogTemp: (data: IDeleteBlog) => Promise<{
    data: {
        blogTempId: string;
        isDelete: boolean;
    };
}>;
declare const detailBlogTemp: (data: IDetailBlog) => Promise<{
    data: any;
}>;
declare const listBlogTemp: (data: IListOwnerBlog) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listDonateBlogTemp: (data: IListDonateBlog) => Promise<{
    data: any[];
}>;
declare const listRewardBlogTemp: (data: IListRewardBlog) => Promise<{
    data: {
        totalReward: any;
        rewardEvent: any[];
    };
}>;
declare const claimBlogTempReward: (data: IClaimBlogTempReward) => Promise<{
    data: {
        total: number;
    };
}>;
declare const claimFollowReward: (data: IClaimFollowReward) => Promise<{
    data: {
        total: number;
    };
}>;
declare const getFollowReward: (data: IGetFollowReward) => Promise<{
    data: {
        totalReward: any;
    };
}>;
declare const listBlogTempForRepresentative: (data: IListRepresentativeBlog) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMyEditor: (data: IListMyEditor) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMyEditorBlogTemp: (data: IListMyEditorBlog) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMyOwner: (data: IListMyOwner) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMyOwnerBlogTemp: (data: IListMyOwnerBlog) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { createBlogTemp, updateBlogTemp, deleteBlogTemp, detailBlogTemp, listBlogTemp, listDonateBlogTemp, claimBlogTempReward, listRewardBlogTemp, claimFollowReward, getFollowReward, listBlogTempForRepresentative, listMyEditor, listMyEditorBlogTemp, listMyOwner, listMyOwnerBlogTemp };
