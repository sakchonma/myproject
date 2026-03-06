export declare const getListTokenDay: (chainId: Number, token: String, page: Number) => Promise<any>;
export declare const countTransactionPerDay: (chainId: Number, token: String, day: Number) => Promise<any>;
export declare const radisCountTransactionPerDay: (chainId: Number, token: String, page: Number) => Promise<any>;
export declare const jobTransaction: () => Promise<boolean>;
