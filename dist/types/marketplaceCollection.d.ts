import { Schema, Types, ObjectId } from "mongoose";
export interface IListOwnerMarketplaceCollection {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    page?: number;
    limit?: number;
}
export interface IDetailMarketplaceCollection {
    slugname?: string;
}
export interface IUpdateMarketplaceCollection {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    _id?: string;
    name?: string;
    description?: string;
    logo?: string;
    banner?: string;
    tag?: Array<ObjectId>;
    newTag?: Array<String>;
    slugName?: string;
}
export interface IListItemCollection {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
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
