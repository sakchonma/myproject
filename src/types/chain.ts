import { ObjectId, Schema, Types } from "mongoose"

export interface ICreateChain {
  name?: string,
  address?: string,
  chainId?: number,
  image?: string,
}

export interface IListChain {
  name?: string,
  address?: string,
  sort?: string,
  page?: number,
  limit?: number,
}

export interface IListCurrency {
  feature?: string
}

export interface IQueryListChain {
  name?: any,
  active?: boolean
}

export interface IActiveChain {
  address?: string,
  chainId?: string,
  active?: boolean,
}

export interface IListChainByFeature {
  feature?: string
}

export interface IListCurrencyByChain {
  chain?: Array<string>
}

export interface IListCurrencyByFeatureAndChain {
  featureName?: string,
  chainId?: string
}