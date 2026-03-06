import { ICreateSeoMetaTag, IUpdateSeoMetaTag, ISeoMetaTagList, IDeleteSeoMetaTag, ISeoMetaTagDetailAdmin, IGeneratePageAndSeoMetaTagAdmin } from "../../../types/seoMetaTag";
declare const createSeoMetaTag: (data: ICreateSeoMetaTag) => Promise<{
    data: {
        _id: any;
        titleTag: string;
        metaDescription: string;
        keyword: string;
        metaRobots: string;
        altImage: string;
        pageId: string;
        createdAt: number;
        updatedAt: number;
    };
}>;
declare const updateSeoMetaTag: (data: IUpdateSeoMetaTag) => Promise<{
    data: {
        _id: any;
        titleTag: string;
        metaDescription: string;
        keyword: string;
        metaRobots: string;
        altImage: string;
        updatedAt: number;
    };
}>;
declare const listSeoMetaTag: (data: ISeoMetaTagList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const deleteSeoMetaTag: (data: IDeleteSeoMetaTag) => Promise<{
    data: {
        _id: any;
        titleTag: any;
        metaDescription: any;
        keyword: any;
        metaRobots: any;
        altImage: any;
    };
}>;
declare const detailSeoMetaTag: (data: ISeoMetaTagDetailAdmin) => Promise<{
    data: any;
}>;
declare const generatePageAndSeoMetaTag: (data: IGeneratePageAndSeoMetaTagAdmin) => Promise<{
    data: string;
}>;
export { createSeoMetaTag, updateSeoMetaTag, listSeoMetaTag, deleteSeoMetaTag, detailSeoMetaTag, generatePageAndSeoMetaTag };
