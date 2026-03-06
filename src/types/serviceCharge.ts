import { ObjectId, Schema, Types } from "mongoose"

export interface IListServiceCharge {
  eventName?: string,
}

export interface IGetServiceCharge {
  event: string,
  feature: string,
  currency: string
}

export interface IQueryGetServiceCharge {
  isActive: boolean,
  token?: object
}

export interface ICreateServiceCharge {
  feature: string,
  event: string,
  serviceCharge: number,
  creatorFee: number,
  token: string
}
export interface IUpdateServiceCharge {
  id: string,
  serviceCharge: number,
  creatorFee: number,
  token: string
}

export interface IUpdateActiveServiceCharge {
  id: string,
  active: boolean
}

export interface IListAdminServiceCharge {
  page: number,
  limit: number,
  feature: string,
  event?: string,
  token?: string
}