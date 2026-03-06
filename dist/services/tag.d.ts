import { IGetTagActive, ILitTopTagBlog } from "../types/tags";
declare const getTagActive: (data: IGetTagActive) => Promise<{
    data: any;
}>;
declare const litTopTagBlog: (data: ILitTopTagBlog) => Promise<{
    limit: number;
    data: any[];
}>;
export { getTagActive, litTopTagBlog };
