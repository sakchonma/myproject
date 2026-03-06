import { Schema, Types, ObjectId } from "mongoose";
export interface ITransactionList {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    day?: number;
}
