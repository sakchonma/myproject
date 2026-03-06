import { ObjectId, Schema, Types } from "mongoose";
export interface ICreateDocument {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    feature?: string;
    index?: number;
}
export interface IUpdateDocument {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    documentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    index?: number;
}
export interface IDeleteDocument {
    documentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ICreateMainTopic {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    documentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    index?: number;
}
export interface IUpdateMainTopic {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    mainTopicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    index?: number;
}
export interface IDeleteMainTopic {
    mainTopicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IListDocument {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    featureName?: string;
}
export interface IDetailDocumentTopic {
    topicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ICreateTopic {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    mainTopicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    title?: string;
    description?: string;
    method?: string;
    index?: number;
}
export interface IUpdateTopic {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    topicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    title?: string;
    description?: string;
    method?: string;
    index?: number;
}
export interface IDeleteTopic {
    topicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ICreateContent {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    topicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    content?: object;
}
export interface IUpdateContent {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    contentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    content?: object;
}
export interface IUpdateDocumentActive {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    documentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    active?: boolean;
}
export interface IUpdateMainTopicActive {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    mainTopicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    active?: boolean;
}
export interface IUpdateTopicActive {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    topicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    active?: boolean;
}
export interface IDetailDocumentTopicForUser {
    ref?: string;
}
export interface ICreateSubTopic {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    topicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    title?: string;
    description?: string;
    method?: string;
    index?: number;
}
export interface IUpdateSubTopic {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    subTopicId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    title?: string;
    description?: string;
    method?: string;
    index?: number;
}
