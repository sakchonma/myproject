import { ICreateDocument, IUpdateDocument, ICreateMainTopic, IUpdateMainTopic, IDeleteMainTopic, IDeleteDocument, ICreateTopic, IUpdateTopic, IDeleteTopic, ICreateContent, IUpdateContent, IUpdateDocumentActive, IUpdateMainTopicActive, IUpdateTopicActive, IListDocument, IDetailDocumentTopic, ICreateSubTopic, IUpdateSubTopic } from "../../../types/document";
import mongoose from "mongoose";
declare const createDocument: (data: ICreateDocument) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const updateDocument: (data: IUpdateDocument) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const deleteDocument: (data: IDeleteDocument) => Promise<{
    data: {
        message: string;
    };
}>;
declare const createMainTopic: (data: ICreateMainTopic) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const updateMainTopic: (data: IUpdateMainTopic) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const deleteMainTopic: (data: IDeleteMainTopic) => Promise<{
    data: {
        message: string;
    };
}>;
declare const createTopic: (data: ICreateTopic) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const updateTopic: (data: IUpdateTopic) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const deleteTopic: (data: IDeleteTopic) => Promise<{
    data: {
        message: string;
    };
}>;
declare const createContent: (data: ICreateContent) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const updateContent: (data: IUpdateContent) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const updateDocumentActive: (data: IUpdateDocumentActive) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const updateMainTopicActive: (data: IUpdateMainTopicActive) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const updateTopicActive: (data: IUpdateTopicActive) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const listDocument: (data: IListDocument) => Promise<{
    status: boolean;
    data: any[];
}>;
declare const detailDocumentTopic: (data: IDetailDocumentTopic) => Promise<{
    data: any;
}>;
declare const createSubTopic: (data: ICreateSubTopic) => Promise<{
    data: {
        message: string;
        _id: any;
    };
}>;
declare const updateSubTopic: (data: IUpdateSubTopic) => Promise<{
    data: {
        message: string;
        _id: string | mongoose.Types.ObjectId | mongoose.Schema.Types.ObjectId;
    };
}>;
export { createDocument, updateDocument, deleteDocument, createMainTopic, updateMainTopic, deleteMainTopic, createTopic, updateTopic, deleteTopic, createContent, updateContent, updateDocumentActive, updateMainTopicActive, updateTopicActive, listDocument, detailDocumentTopic, createSubTopic, updateSubTopic };
