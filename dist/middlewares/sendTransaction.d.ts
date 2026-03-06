export declare const sendTransaction: (ABI: any, _to: any) => Promise<unknown>;
export declare const sendTransactionBinance: (ABI: any, _to: any) => Promise<unknown>;
export declare const getTransactions: (ABI: any, _to: any) => Promise<unknown>;
export declare const getCurrentGasPrice: () => Promise<any>;
export declare const sendTransactionByManual: (ABI: any, _to: any, from: any, privateKey: any) => Promise<unknown>;
export declare const getTransactionsMultiChain: (ABI: any, _to: any, rpcUrlGet: any) => Promise<unknown>;
export declare const sendTransactionMultiChain: (ABI: any, _to: any, multiChainWeb3: any) => Promise<unknown>;
export declare const sendTransactionWithoutConfirm: (ABI: any, _to: any) => Promise<unknown>;
