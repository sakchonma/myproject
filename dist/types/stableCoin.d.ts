export interface ICreateStableCoin {
    chain?: string;
    symbol?: string;
    currencyName?: string;
    isStablecoin?: boolean;
    image?: string;
    addressCoin?: string;
}
export interface IUpdateStableCoin {
    stableCoinId?: string;
    addressCoin?: string;
    chain?: string;
    symbol?: string;
    currencyName?: string;
    isStablecoin?: boolean;
    image?: string;
}
export interface IListStableCoin {
    page?: number;
    limit?: number;
    sort?: string;
    symbol?: string;
    currencyName?: string;
    networkName?: string;
}
export interface IQueryListStableCoin {
    symbol?: any;
    currencyName?: any;
}
export interface IDeleteStableCoin {
    stableCoinId?: any;
}
export interface IGetStableCoinByChain {
    chain?: any;
}
export interface IUpdateStatusStableCoin {
    stablecoin?: string;
    status?: boolean;
}
