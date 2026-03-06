import { Schema, Types, ObjectId } from "mongoose";
export interface IListNotification {
    page?: number;
    limit?: number;
    sort?: string;
    sortAsc?: boolean;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListPreviousNotification {
    page?: number;
    limit?: number;
    sort?: string;
    sortAsc?: boolean;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListTodayNotification {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IUpdateNotification {
    notificationId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    isRead?: boolean;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
