import { IListMarketPlaceHistory, IListEventMarketPlaceHistory, IListOwnerMarketPlaceHistory, IListMarketPlaceHistoryBuyAndSell, IListMarketPlaceItemHistoryTransfer, IListMarketPlaceHistoryBuy, IListMarketPlaceSellHistory, IListMarketPlaceOfferHistory } from "../../types/marketplaceHistory";
declare const listMarketPlaceHistory: (data: IListMarketPlaceHistory) => Promise<{
    data: any[];
}>;
declare const listEventMarketPlaceHistory: (data: IListEventMarketPlaceHistory) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listOwnerMarketPlaceHistory: (data: IListOwnerMarketPlaceHistory) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceHistoryBuyAndSell: (data: IListMarketPlaceHistoryBuyAndSell) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceItemHistoryTransfer: (data: IListMarketPlaceItemHistoryTransfer) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceHistoryBuy: (data: IListMarketPlaceHistoryBuy) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceSellHistory: (data: IListMarketPlaceSellHistory) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceOfferHistory: (data: IListMarketPlaceOfferHistory) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { listMarketPlaceHistory, listEventMarketPlaceHistory, listOwnerMarketPlaceHistory, listMarketPlaceHistoryBuyAndSell, listMarketPlaceItemHistoryTransfer, listMarketPlaceHistoryBuy, listMarketPlaceSellHistory, listMarketPlaceOfferHistory };
