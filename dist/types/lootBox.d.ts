import { ObjectId, Schema, Types } from "mongoose";
export interface IItemLootBox {
    name?: string;
    probability?: string;
    description?: string;
    type?: string;
    image?: string;
    itemId?: string;
    itemAddress?: string;
    metadata?: object;
    color?: string;
}
export interface ICreateLootBox {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    name?: string;
    image?: string;
    description?: string;
    item?: Array<IItemLootBox>;
    category?: string;
}
export interface IKeyFor {
    address?: string;
    amount?: number;
}
export interface ICreateLootboxOpenKey {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    boxId?: string;
    keyFor?: Array<IKeyFor>;
}
export interface IListLootboxKeyUser {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    nameLootBox?: string;
    page?: number;
    limit?: number;
}
export interface ICreateUPOLootBox {
    address?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    image?: string;
    description?: string;
    item?: Array<IItemLootBox>;
    chain?: string;
}
export interface IListLootboxProject {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    nameLootBox?: string;
    scStatus?: string;
    page?: number;
    limit?: number;
}
export interface IQueryLootboxProject {
    name?: any;
    scStatus?: any;
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    lootBox?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
}
export interface IDetailLootboxProject {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    boxId?: string;
}
export interface IListLootboxProjectKey {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    addressUser?: string;
    boxId?: string;
    page?: number;
    limit?: number;
}
export interface IListLootboxUserItem {
    address?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    nameLootBox?: string;
    nameItem?: string;
    page?: number;
    limit?: number;
}
export interface IListLootboxProjectUserItem {
    address?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IDetailLootboxProjectKey {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    lootBoxId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
}
export interface IDetailLootboxProjectItemUser {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    lootBoxId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ICategoryLootbox {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListTransactionEvent {
    address?: string;
    event?: string;
    page?: number;
    limit?: number;
}
export interface IDetailBalance {
    address?: string;
    type?: string;
}
export interface IUpdateLootBoxProfile {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    lootboxBanner?: string;
    lootboxDescription?: string;
}
export interface IDetailProfileUser {
    address?: string;
}
export interface IStatusLootboxProject {
    lootBoxId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IItemRandom {
    requestId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
}
export interface IListLootBoxItem {
    lootboxId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    limit?: number;
    sort?: string;
    sortBy?: number;
}
export interface IListLootBoxUser {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    page?: number;
    limit?: number;
    category?: string;
    nameLootBox?: string;
    sort?: string;
}
export interface IListLootboxRandomHistory {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    startAt?: string;
    endAt?: string;
    page?: number;
    limit?: number;
    sortBy?: number;
}
export interface IDetailRandomLootBox {
    requestId?: string;
}
