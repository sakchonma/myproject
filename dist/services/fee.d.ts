import { IGetFeeDetail } from "../types/fee";
declare const getFeeDetail: (data: IGetFeeDetail) => Promise<{
    data: {
        fee: any;
        minPrice: any;
    } | {
        fee?: undefined;
        minPrice?: undefined;
    };
}>;
export { getFeeDetail };
