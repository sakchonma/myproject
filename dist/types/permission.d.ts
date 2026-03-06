import { Schema, Types, ObjectId } from "mongoose";
export interface ICreatePermission {
    address?: string;
    representative?: string;
    feature?: Array<string>;
}
export interface IDeletePermission {
    address?: string;
    representative?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListPermissionOwner {
    address?: string;
    feature?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IListPermissionRepresentative {
    address?: string;
    feature?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IUpdatePermissionStatus {
    address?: string;
    owner?: string;
    status?: string;
}
export interface IUpdatePermission {
    address?: string;
    representative?: string;
    features?: string[];
}
export interface IDetailPermission {
    representative?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
}
export interface IDeleteMyPermission {
    address?: string;
    owner?: string;
}
export interface ICreatePermissionFeature {
    feature?: string;
}
export interface IUpdatePermissionFeature {
    id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    feature?: string;
}
export interface IDeletePermissionFeature {
    id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IGetPermissionFeature {
    feature?: string;
    active?: boolean;
    page?: number;
    limit?: number;
}
export interface ISetActivePermissionFeature {
    permissionFeatureId?: string;
}
export interface IListReport {
    address?: string;
    key?: string;
}
