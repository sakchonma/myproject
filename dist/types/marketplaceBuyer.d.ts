import { Schema, Types, ObjectId } from "mongoose";
export interface IListMarketPlace {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    priceMin?: string;
    priceMax?: string;
    type?: string;
    currencyDefault?: string;
    buy?: string;
    category?: string;
    chain?: any;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IDetailMarketPlaceSell {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    id?: string;
    isBundle?: string;
}
export interface ICreateMarketPlaceBuy {
    address?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    bundle?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    sellId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    txHash?: string;
    ipAddress?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ICreateCounterMarketPlaceOffer {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    bundle?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    sell?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    to?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    priceCounter?: any;
    ipAddress?: string;
}
export interface ICreateMarketPlaceOffer {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    bundle?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    sell?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    to?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    priceOffer?: any;
    ipAddress?: string;
}
export interface IAcceptMarketPlaceOffer {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    offer?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    txHashOffer?: string;
    ipAddress?: string;
}
export interface IUpdateMarketPlaceOffer {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    offer?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    priceOffer?: string;
    ipAddress?: string;
}
export interface IDetailMarketPlaceOfferList {
    itemOrBundelId?: any;
    isBundle?: any;
    page?: number;
    limit?: number;
}
