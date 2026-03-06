export interface ICreateBlogTransfer {
    address?: string;
    amountUPO?: number;
    blogId?: string;
}
export interface IUpdateBlogTransfer {
    address?: string;
    status?: string;
    amountUPO?: number;
    txHash?: string;
    blogId?: string;
}
