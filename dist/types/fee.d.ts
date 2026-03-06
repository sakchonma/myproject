export interface IGetFeeDetail {
    feature: string;
    subService: string;
    currency?: string;
}
export interface IQueryFee {
    feature: string;
    subService: string;
    token?: string;
    isActive: boolean;
}
