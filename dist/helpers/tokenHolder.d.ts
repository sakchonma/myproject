export declare const getTokenHolderApi: (chainId: Number, token: String, page: Number, limit: Number) => Promise<{
    holders: any[];
    has_more: boolean;
}>;
export declare const getTokenHolderWhalesAndInvestorsApi: (chainId: Number, token: String, page: Number, limit: Number) => Promise<{
    holdersWhales: any[];
    holdersInvestor: any[];
    countPercentWhales: number;
    countPercentInvestor: number;
    countPercentDetail: number;
}>;
export declare const getTokenHolderRedis: (chainId: Number, token: String, page: Number, limit: Number) => Promise<any>;
export declare const getTokenHolderWhalesAndInvestorsRedis: (chainId: Number, token: String, page: Number, limit: Number) => Promise<any>;
