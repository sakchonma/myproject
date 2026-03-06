
import { Document, Schema, Types, ObjectId } from "mongoose"
// Interface Services Create Banner
export interface IProjectBannerCreate {
  title?: string,
  address?: string,
  index?: Number,
  active?: Boolean,
  imageUrl?: string,
  size?: string,
  linkUrl?: string,
  type?: string,
  startAt?: Number,
  endAt?: Number,
}
export interface IProjectBannerAdminCreate {
  title?: string,
  address?: string,
  imageUrl?: string,
  size?: string,
  linkUrl?: string,
  type?: string,
  startAt?: Date,
  endAt?: Date,
}

export interface IProjectBannerUpdate {
  bannerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string,
  address?: string,
  title?: string,
  linkUrl?: string,
  size?: string,
  index?: Number,
  imageUrl?: string,
  type?: string,
  startAt?: Date
}

// Interface Services Swap banner
export interface IProjectBannerSwap {
  [listBanner: string]: { bannerId?: ObjectId |
    Types.ObjectId |
    Schema.Types.ObjectId |
    string,
    index?: number,
  };
}

export interface IProjectHighestBannerIndex {
  type?: string
}

export interface IProjectBannerSwapAdmin {
  type: string,
  listBanner: Array <IProjectBannerSwapAdminArray>
}
export interface IProjectBannerSwapAdminArray {
  bannerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string,
  index?: number
}

export interface IProjectBannerUpdateStatus {
  bannerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string,
  status?: Boolean
}
// Interface Services List banner
export interface IProjectBannerList {
  type?: string,
  active?: Boolean,
  page?: number,
  sort?: string,
  limit?: number,
}

// Interface Services banner delete
export interface IProjectBannerDelete {
  bannerId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
}

export interface IProjectBannerCreateOwner {
  title?: string,
  address?: string,
  statusApprove?: string,
  active?: Boolean,
  imageUrl?: string,
  size?: string,
  linkUrl?: string,
  type?: string,
  startAt?: Date,
  endAt?: Date,
}

export interface IProjectBannerOwnerUpdate {
  bannerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string,
  address?: string,
  title?: string,
  linkUrl?: string,
  size?: string,
  index?: Number,
  imageUrl?: string,
  type?: string,
  statusApprove?: string,
  startAt?: Date,
}

export interface IBannerApprove {
  arrayBanner?: Array<IBanner>,
}

export interface IBanner {
  bannerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string,
  statusApprove?: string,
  active?: string
}

export interface IBannerList {
  page?: number,
  type?: string,
  address?: string,
}

export interface IBannerListOwner {
  address?: string,
  active?: boolean,
}

export interface IQueryBanner {
  page?: number,
  sort?: string,
  type?: string,
  profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string,
}

export interface IDeleteBanner {
  bannerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string,
  address?: string,
  wantDelete?: Boolean,
}

export interface ICountBannerList {
  startAt?: Number,
}