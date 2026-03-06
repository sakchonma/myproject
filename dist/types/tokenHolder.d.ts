import { Schema, Types, ObjectId } from "mongoose";
export interface IHolderList {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    limit?: number;
}
