export interface ICreateSeoMetaTag {
    pageId: string;
    titleTag: string;
    metaDescription: string;
    keyword: string;
    metaRobots: string;
    altImage: string;
}
export interface IUpdateSeoMetaTag {
    metaTagId: string;
    titleTag: string;
    metaDescription: string;
    keyword: string;
    metaRobots: string;
    altImage: string;
}
export interface ISeoMetaTagList {
    search?: string;
    page?: number;
    limit?: number;
    sort?: string;
    address?: string;
    title?: string;
}
export interface IQueryListSeoMetaTag {
    titleTag?: any;
    keyword?: any;
    page?: number;
    sort?: string;
    $or?: any;
}
export interface IDeleteSeoMetaTag {
    metaTagId?: string;
}
export interface ISeoMetaTagDetail {
    url: string;
    address?: string;
}
export interface ISeoMetaTagDetailAdmin {
    metaTagId: string;
    address?: string;
}
export interface IGeneratePageAndSeoMetaTagAdmin {
    topic: string;
}
