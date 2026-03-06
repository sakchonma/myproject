import { IListSell, IUpdateMarketPlaceSell, ICancelMarketPlaceSell, ICreateMarketPlaceSell, IDetailMarketPlaceSellAgain, IListMarketPlaceSellExpire, IListMarketPlaceSellError, IDetailMarketPlaceSellError } from "../../../types/seller";
declare const updateMarketPlaceSell: (data: IUpdateMarketPlaceSell) => Promise<{
    data: {
        currencyDefault: any;
        priceCurrency: any;
        ending: number;
        txHashPrice: any;
        txHashTime: any;
        scPrice: any;
        scTime: any;
        updatedAt: number;
        message: string;
    };
}>;
declare const listSellMarketPlace: (data: IListSell) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const cancelMarketPlaceSell: (data: ICancelMarketPlaceSell) => Promise<{
    data: {
        txHashCancel: any;
        updatedAt: number;
        message: string;
    };
}>;
declare const createMarketPlaceSell: (data: ICreateMarketPlaceSell) => Promise<{
    data: any;
}>;
declare const detailMarketPlaceSellAgain: (data: IDetailMarketPlaceSellAgain) => Promise<{
    isBundle: boolean;
    data: any;
}>;
declare const listMarketPlaceSellExpire: (data: IListMarketPlaceSellExpire) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceSellError: (data: IListMarketPlaceSellError) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailMarketPlaceSellError: (data: IDetailMarketPlaceSellError) => Promise<{
    isOwner: boolean;
    isBundle: boolean;
    data: any;
}>;
export { updateMarketPlaceSell, listSellMarketPlace, cancelMarketPlaceSell, createMarketPlaceSell, detailMarketPlaceSellAgain, listMarketPlaceSellExpire, listMarketPlaceSellError, detailMarketPlaceSellError };
