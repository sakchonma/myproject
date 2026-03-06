import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateMarketPlaceItem {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    chain?: string;
    contractAddress?: string;
    tokenStandard?: string;
    tokenId?: string;
    name?: string;
    description?: string;
    urlImage?: string;
    tag?: Array<string>;
    newTag?: Array<string>;
}
export interface ICreateMarketPlaceBundle {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    id?: Array<string>;
    image?: Array<string>;
    name?: string;
    description?: string;
}
export interface IUpdateMarketPlaceItem {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    bundle?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    tag?: Array<string>;
    newTag?: Array<string>;
}
export interface IUpdateMarketPlaceBundle {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    item?: Array<string>;
    image?: Array<string>;
    name?: string;
    description?: string;
}
export interface IListMarketPlaceItem {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    sort?: string;
    isActive?: boolean;
    chain?: string;
    page?: number;
    limit?: number;
}
export interface IQueryItem {
    name?: any;
    page?: number;
    sort?: string;
    type?: string;
    sellerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListSell {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: any;
    sort?: string;
    quantity?: string;
    currency?: string;
    priceMin?: string;
    priceMax?: string;
    page?: number;
    limit?: number;
}
export interface IQueryListSell {
    page?: number;
    sort?: string;
    name?: any;
    currencyDefault?: any;
    isBundles?: any;
    price?: any;
    isBuy?: any;
    ending?: any;
}
export interface IDetailSell {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    id?: string;
    isBundle?: string;
}
export interface IUpdateMarketPlaceSell {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    sellId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    currencyDefault?: string;
    priceCurrency?: string;
    ending?: number;
    txHashPrice?: string;
    txHashTime?: string;
}
export interface IDeleteMarketMarketBundle {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    id?: any;
}
export interface IDeleteMarketMarketItem {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    item?: Array<string>;
}
export interface IListMarketPlaceOfferReceived {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: any;
    page?: number;
    sort?: string;
    limit?: number;
}
export interface IListMarketPlaceOfferSend {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: any;
    page?: number;
    sort?: string;
    limit?: number;
}
export interface ICancelMarketPlaceSell {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    ipAddress?: string;
    sellId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    txHashCancel?: string;
}
export interface IListMarketPlaceOfferCompleted {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: any;
    page?: number;
    sort?: string;
    limit?: number;
}
export interface IDetailMarketPlaceOffer {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    itemOrBundelId?: any;
    isBundle?: any;
    buyerId?: any;
}
export interface ICreateCounterMarketPlaceOffer {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    bundle?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    sell?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    to?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    priceCounter?: any;
    txHash?: any;
    ipAddress?: string;
}
export interface IAcceptMarketPlaceOffer {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    bundle?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    sell?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    to?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    priceOffer?: any;
    txHash?: any;
    ipAddress?: string;
}
export interface ICreateMarketPlaceSell {
    userId?: string;
    ipAddress?: string;
    typeSell?: string;
    txHash?: string;
    priceCurrency?: string;
    currencyDefault?: string;
    starting?: number;
    ending?: number;
    bundle?: string;
    item?: Array<Iitems>;
}
export interface Iitems {
    id?: string;
    amount?: number;
}
export interface IListMarketPlaceBundle {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IQueryBundle {
    name?: any;
    page?: number;
    sort?: string;
    type?: string;
    createdBy?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListMarketPlaceSellActive {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    sort?: string;
    page?: number;
    limit?: number;
    currencyDefault?: string;
    type?: string;
    priceMin?: string;
    priceMax?: string;
}
export interface IQuerySellActive {
    name?: any;
    page?: number;
    sort?: string;
    type?: string;
    sellerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    currencyDefault?: any;
}
export interface IListMarketPlaceSellInActive {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    sort?: string;
    page?: number;
    limit?: number;
    type?: string;
}
export interface IQuerySellInActive {
    name?: any;
    page?: number;
    sort?: string;
    type?: string;
    sellerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListMarketPlaceItemForBundle {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    limit?: number;
}
export interface IDetailMarketPlaceSellAgain {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    id?: string;
    isBundle?: string;
}
export interface IListMarketPlaceSellError {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    sort?: string;
    page?: number;
    limit?: number;
    type?: string;
}
export interface IDetailMarketPlaceSellError {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    id?: string;
    isBundle?: string;
}
export interface IListMarketPlaceSellExpire {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: any;
    type?: string;
    page?: number;
    sort?: string;
    limit?: number;
}
