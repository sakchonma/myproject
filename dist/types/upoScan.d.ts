import { ObjectId, Schema, Types } from "mongoose";
export interface IDailyListProjectItem {
    lootboxId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    limit?: number;
    sort?: string;
    sortBy?: number;
}
