import { Schema, Types, ObjectId } from "mongoose";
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
export interface IQuery {
    page?: number;
    sort?: string;
    name?: any;
    currencyDefault?: any;
    isBundles?: any;
    price?: any;
}
export interface IDetailSell {
    address?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    id?: string;
    isBundle?: string;
}
