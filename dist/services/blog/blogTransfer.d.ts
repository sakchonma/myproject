import { ICreateBlogTransfer, IUpdateBlogTransfer } from "../../types/blogTransfer";
declare const createBlogTransfer: (data: ICreateBlogTransfer) => Promise<{
    data: {
        _id: any;
        seller: any;
        buyer: any;
        amountUPO: any;
        blog: any;
        purchasedAt: any;
    };
}>;
declare const updateBlogTransfer: (data: IUpdateBlogTransfer) => Promise<{
    data: {
        _id: any;
        seller: any;
        buyer: any;
        blog: any;
        status: any;
    };
}>;
export { createBlogTransfer, updateBlogTransfer };
