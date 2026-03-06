export declare const checkSortList: (sortList: String) => Promise<boolean>;
export declare const checkBlogSocial: (social: String) => Promise<boolean>;
export declare const getListBlogRadis: (nameRadis: string, profileIdForQuery?: any, query?: any) => Promise<any>;
export declare const getListBlog: (profileIdForQuery?: any, query?: any) => Promise<{
    data: any[];
}>;
