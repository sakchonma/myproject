export interface ICreateCurrency {
    chain?: string;
    symbol?: string;
    currencyName?: string;
    isStablecoin?: boolean;
    image?: string;
    addressCoin?: string;
    feature?: string;
}
export interface IListCurrency {
    chain?: string;
    feature?: string;
    chainId?: number;
    currencyName?: string;
    featureName?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IUpdateCurrency {
    currencyId?: string;
    chain?: string;
    symbol?: string;
    currencyName?: string;
    isStablecoin?: boolean;
    image?: string;
    addressCoin?: string;
    feature?: string;
}
