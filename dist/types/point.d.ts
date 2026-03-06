import { Schema, Types, ObjectId } from "mongoose";
export interface IListPointHistory {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    search?: string;
    page?: number;
    limit?: number;
}
