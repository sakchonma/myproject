import { ObjectId, Schema, Types } from "mongoose";
export interface IVoteContestCreate {
    projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    type: String;
    startTimeAt: Number;
    endTimeAt: Number;
}
