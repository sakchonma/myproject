import { ObjectId, Schema, Types } from "mongoose";

export interface IRoiList {
  listing_date_year?: number,
  listing_date_month?: number,
}

export interface IHeatmapList {
  listing_date_year?: number,
  listing_date_month?: number,
}


export interface IProjectList {
  sort?: string,
  search?: string,
  page?: number,
  limit?: number,
}