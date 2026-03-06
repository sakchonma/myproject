import { IListChain, IListCurrency, IListChainByFeature, IListCurrencyByChain, IListCurrencyByFeatureAndChain } from "../types/chain";
declare const listChain: (data: IListChain) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const addOnChainId: (data: any) => Promise<{
    data: {
        result: any[];
    };
}>;
declare const listCurrency: (data: IListCurrency) => Promise<{
    data: any[];
}>;
declare const listChainByFeature: (data: IListChainByFeature) => Promise<{
    data: any[];
}>;
declare const listCurrencyByChain: (data: IListCurrencyByChain) => Promise<{
    data: any[];
}>;
declare const listCurrencyByFeatureAndChain: (data: IListCurrencyByFeatureAndChain) => Promise<{
    data: any[];
}>;
export { listChain, addOnChainId, listCurrency, listChainByFeature, listCurrencyByChain, listCurrencyByFeatureAndChain };
