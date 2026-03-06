import { ObjectId, Schema, Types } from "mongoose"

export interface IListEvent {
  page?: number,
  limit?: number,
  feature?: string,
  subEvent?: string,
}
