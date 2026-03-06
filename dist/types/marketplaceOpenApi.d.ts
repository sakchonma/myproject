import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateItemSeller {
    ipAddress?: string;
    openApiId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    featureId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    chain?: string;
    contractAddress?: string;
    tokenStandard?: string;
    tokenId?: string;
    name?: string;
    description?: string;
    urlImage?: string;
    tag?: Array<string>;
    typeSell?: string;
    txHash?: string;
    currencyDefault?: string;
    priceCurrency?: string;
    ending?: number;
    amount?: number;
    sellerAddress?: string;
}
export interface IListItemSellActive {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    sellerAddress?: string;
    search?: string;
    sort?: string;
    page?: number;
    limit?: number;
    currencyDefault?: string;
    priceMin?: string;
    priceMax?: string;
}
export interface IQueryItemSellerActive {
    name?: any;
    page?: number;
    sort?: string;
    type?: string;
    sellerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    currencyDefault?: any;
}
export interface IDetailMarketPlaceSell {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    id?: string;
}
export interface IUpdateSellerItem {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    sellerAddress?: string;
    sellId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    currencyDefault?: string;
    priceCurrency?: string;
    ending?: number;
    txHashPrice?: string;
    txHashTime?: string;
    openApiId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ICancelMarketPlaceSell {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    sellerAddress?: string;
    sellId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    txHashCancel?: string;
    openApiId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ICreateMarketPlaceBuy {
    itemId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    buyerAddress?: string;
    sellId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    txHash?: string;
    ipAddress?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IAcceptMarketPlaceOffer {
    sellerAddress?: string;
    buyerAddress?: string;
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    sell?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    priceOffer?: any;
    txHash?: any;
    ipAddress?: string;
}
export interface ICreateCounterSeller {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    sellerAddress?: string;
    buyerAddress?: string;
    priceCounter?: string;
    sell?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    txHash?: string;
}
export interface ICreateCounterBuyer {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    buyerAddress?: string;
    priceCounter?: string;
    sell?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    txHash?: string;
}
export interface IAcceptBuyerOffer {
    buyerAddress: string;
    offer: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    txHash: string;
    ipAddress: string;
}
export interface IUpdateMarketPlaceOffer {
    offer?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    priceOffer?: string;
    buyerAddress?: string;
    ipAddress?: string;
}
export interface IListOfferReceived {
    openApiUserId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    search?: any;
    page?: number;
    sort?: string;
    limit?: number;
}
export interface ICreateMarketPlaceOffer {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    itemId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    sellId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    priceOffer?: any;
    buyerAddress?: any;
    ipAddress?: string;
}
export interface IListMarketPlaceOfferSend {
    openApiUserId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    search?: any;
    page?: number;
    sort?: string;
    limit?: number;
}
export interface IListMarketPlaceOfferCompleted {
    openApiUserId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    search?: any;
    page?: number;
    sort?: string;
    limit?: number;
}
export interface IListItemHistory {
    openApiUserId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    chainName?: string;
    contractAddress?: string;
    tokenId?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketPlaceHistoryBuy {
    openApiUserId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    status?: string;
    address?: string;
    page?: number;
    limit?: number;
}
export interface IDetailCollection {
    slugname: string;
}
export interface IListOwnerCollection {
    openApiUserId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    page?: number;
    limit?: number;
}
export interface IDetailMarketPlaceOffer {
    openApiUserId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    itemId?: string;
    buyerAddress?: string;
}
export interface IListMarketPlaceSellHistory {
    openApiUserId?: string;
    address?: string;
    status?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketPlaceOfferHistory {
    openApiUserId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    status?: string;
    address?: string;
    eventName?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketplaceItemInventory {
    openApiUserId?: string;
    search?: any;
    chain?: string;
    address?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketPlaceOfferDetail {
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    limit?: number;
}
export interface IListItemCollection {
    openApiUserId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    slugName?: string;
    currencyDefault?: string;
    chain?: string;
    tag?: string;
    priceMin?: string;
    priceMax?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketPlace {
    openApiUserId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    currencyDefault?: string;
    chain?: any;
    tag?: string;
    priceMin?: string;
    priceMax?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
