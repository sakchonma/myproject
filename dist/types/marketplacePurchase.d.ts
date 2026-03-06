import { Schema, Types, ObjectId } from "mongoose";
export interface IListMarketplacePurchaseOrder {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    page?: number;
    limit?: number;
}
export interface ICreateMarketplacePurchase {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    tokenStandard?: string;
    tokenId?: string;
    name?: string;
    currency?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    chain?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    price?: string;
    amount?: number;
    category?: string;
    image?: string;
}
export interface IListPopularMarketplacePurchaseItem {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketplacePurchaseRecently {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    page?: number;
    limit?: number;
}
export interface IListMyOrderMarketplacePurchaseItem {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    page?: number;
    limit?: number;
}
export interface IListMarketplacePurchaseComplete {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    page?: number;
    limit?: number;
}
export interface IDetailOwnerMarketplacePurchaseItem {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    purchaseItemId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IDetailCompleteMarketplacePurchase {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    purchaseOrderId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
