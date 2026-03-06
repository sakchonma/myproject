import { Schema, Types, ObjectId } from "mongoose";
export interface IListMarketPlaceHistory {
    item?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    bundle?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListEventMarketPlaceHistory {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    eventId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    status?: string;
    page?: number;
    limit?: number;
}
export interface IListOwnerMarketPlaceHistory {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    eventId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    status?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketPlaceMultiChain {
    chain?: Array<string>;
}
export interface IListMarketPlaceHistoryBuyAndSell {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketPlaceItemHistoryTransfer {
    contractAddress?: string;
    tokenId?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketPlaceHistoryBuy {
    status?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketPlaceSellHistory {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    status?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketPlaceOfferHistory {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    status?: string;
    eventId?: string;
    page?: number;
    limit?: number;
}
