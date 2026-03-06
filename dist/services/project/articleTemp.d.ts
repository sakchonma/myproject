import { ICreateArticle, IUpdateArticle, IAriticleTempList, IDeleteArticle } from "../../types/article";
declare const createArticle: (data: ICreateArticle) => Promise<{
    data: {
        _id: any;
        title: any;
        detail: any;
        link: any;
        index: any;
        imageUrl: any;
        startDate: number;
        statusApprove: any;
    };
}>;
declare const updateArticle: (data: IUpdateArticle) => Promise<{
    data: {
        _id: any;
        title: any;
        detail: any;
        link: any;
        index: any;
        imageUrl: any;
        startDate: number;
        statusApprove: any;
    };
}>;
declare const listArticle: (data: IAriticleTempList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const deleteArticle: (data: IDeleteArticle) => Promise<{
    data: {
        _id: any;
        title: any;
        detail: any;
        link: any;
        index: any;
        imageUrl: any;
        startDate: number;
        statusApprove: any;
        wantDelete: any;
        isDelete: boolean;
    };
}>;
export { createArticle, updateArticle, listArticle, deleteArticle };
