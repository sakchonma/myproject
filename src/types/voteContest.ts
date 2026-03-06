import { ObjectId, Schema, Types } from "mongoose"
export interface IVoteContestCreate {
  projectId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string,
  type: String,//1d 7d 1m 3m
  startTimeAt: Number,
  endTimeAt: Number,
}