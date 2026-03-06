import { ICreateItemSeller, IListItemSellActive, IDetailMarketPlaceSell, IUpdateSellerItem, ICancelMarketPlaceSell, ICreateMarketPlaceBuy, ICreateCounterSeller, IAcceptMarketPlaceOffer, ICreateCounterBuyer, IUpdateMarketPlaceOffer, IAcceptBuyerOffer, IListOfferReceived, ICreateMarketPlaceOffer, IListItemHistory, IListMarketPlaceOfferSend, IListMarketPlaceOfferCompleted, IDetailCollection, IListOwnerCollection, IListMarketPlaceHistoryBuy, IDetailMarketPlaceOffer, IListMarketPlaceSellHistory, IListMarketPlaceOfferHistory, IListMarketplaceItemInventory, IListMarketPlaceOfferDetail, IListItemCollection, IListMarketPlace } from "../../types/marketplaceOpenApi";
declare const createItemSeller: (data: ICreateItemSeller) => Promise<{
    status: boolean;
    message: string;
}>;
declare const listItemSellerActive: (data: IListItemSellActive) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailMarketPlaceSell: (data: IDetailMarketPlaceSell) => Promise<{
    isOwner: boolean;
    data: any;
}>;
declare const updateSellerItem: (data: IUpdateSellerItem) => Promise<{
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
declare const cancelSellerItem: (data: ICancelMarketPlaceSell) => Promise<{
    data: {
        txHashCancel: any;
        updatedAt: number;
        message: string;
    };
}>;
declare const createMarketPlaceBuy: (data: ICreateMarketPlaceBuy) => Promise<{
    data: any;
}>;
declare const createMarketPlaceOffer: (data: ICreateMarketPlaceOffer) => Promise<any>;
declare const acceptMarketPlaceOffer: (data: IAcceptMarketPlaceOffer) => Promise<any>;
declare const createCounterSeller: (data: ICreateCounterSeller) => Promise<{
    message: string;
}>;
declare const createCounterBuyer: (data: ICreateCounterBuyer) => Promise<{
    message: string;
}>;
declare const updateMarketPlaceOffer: (data: IUpdateMarketPlaceOffer) => Promise<{
    data: any;
}>;
declare const acceptBuyerOffer: (data: IAcceptBuyerOffer) => Promise<{
    data: {
        message: string;
    };
}>;
declare const listMarketPlaceOfferReceived: (data: IListOfferReceived) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceOfferSend: (data: IListMarketPlaceOfferSend) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceOfferCompleted: (data: IListMarketPlaceOfferCompleted) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listItemHistory: (data: IListItemHistory) => Promise<{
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
declare const detailCollection: (data: IDetailCollection) => Promise<{
    data: any;
}>;
declare const listOwnerCollection: (data: IListOwnerCollection) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const detailMarketPlaceOffer: (data: IDetailMarketPlaceOffer) => Promise<{
    data: any;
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
declare const listMarketplaceItemInventory: (data: IListMarketplaceItemInventory) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceOfferDetail: (data: IListMarketPlaceOfferDetail) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listItemCollection: (data: IListItemCollection) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlace: (data: IListMarketPlace) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
export { createItemSeller, listItemSellerActive, detailMarketPlaceSell, updateSellerItem, cancelSellerItem, createMarketPlaceBuy, createCounterSeller, acceptMarketPlaceOffer, createCounterBuyer, acceptBuyerOffer, updateMarketPlaceOffer, listMarketPlaceOfferReceived, createMarketPlaceOffer, listItemHistory, listMarketPlaceOfferSend, listMarketPlaceOfferCompleted, listMarketPlaceHistoryBuy, detailCollection, listOwnerCollection, detailMarketPlaceOffer, listMarketPlaceSellHistory, listMarketPlaceOfferHistory, listMarketplaceItemInventory, listMarketPlaceOfferDetail, listItemCollection, listMarketPlace };
