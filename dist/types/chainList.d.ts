export interface ICreateChainList {
    networkName?: string;
    rpcUrl?: string;
    currencySymbol?: string;
    blockExplorerUrl?: string;
    chain?: string;
}
export interface IUpdateChainList {
    chainListId?: string;
    networkName?: string;
    rpcUrl?: string;
    currencySymbol?: string;
    blockExplorerUrl?: string;
    chain?: string;
}
export interface IListChainList {
    page?: number;
    limit?: number;
    sort?: string;
    networkName?: string;
}
export interface IQueryListChainList {
    networkName?: any;
}
export interface IDeleteChainList {
    chainListId?: any;
}
export interface IGetChainList {
    chainId?: string;
}
