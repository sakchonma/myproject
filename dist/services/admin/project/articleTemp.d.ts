import { IAriticleTempList, IApprove, IUpdateArticle, IArticleSwap } from "../../../types/article";
declare const listArticle: (data: IAriticleTempList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const approveArticle: (data: IApprove) => Promise<{
    data: any[];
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
declare const articleSwap: (data: IArticleSwap) => Promise<{
    data: any;
}>;
export { listArticle, approveArticle, updateArticle, articleSwap };
