import { ObjectId, Schema, Types } from "mongoose";
export interface ISelectPackageContest {
    packageId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    contestId: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    price?: number;
    profileId: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IPackageMyOwner {
    address?: string;
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
