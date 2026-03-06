import { IListReportBlog, IUpdateDonateFeeRate, IUpdatePayFeeRate } from "../../../types/blog";
declare const listReportBlog: (data: IListReportBlog) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const eventBlogToContract: () => Promise<{
    data: {
        success: any[];
        fail: any[];
    };
}>;
declare const updateDonateFeeRate: (data: IUpdateDonateFeeRate) => Promise<{
    data: {
        message: string;
    };
}>;
declare const updatePayFeeRate: (data: IUpdatePayFeeRate) => Promise<{
    data: {
        message: string;
    };
}>;
declare const getDonateFeeRate: () => Promise<{
    data: {
        fee: any;
    };
}>;
declare const getPayFeeRate: () => Promise<{
    data: {
        fee: any;
    };
}>;
export { listReportBlog, eventBlogToContract, updateDonateFeeRate, updatePayFeeRate, getDonateFeeRate, getPayFeeRate };
