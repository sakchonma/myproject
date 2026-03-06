import { Schema, Types, ObjectId } from "mongoose";
export interface IDetailMarketPlaceProfile {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IUpdateMarketPlaceProfile {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    marketplaceBanner?: string;
    marketplaceDescription?: string;
}
