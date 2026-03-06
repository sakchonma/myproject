import { IActiveSeoPage, ICreateSeoPage, IListSeoPage, IUpdateSeoPage } from "../../../types/page";
declare const createSeoPage: (data: ICreateSeoPage) => Promise<{
    data: import("mongoose").Document<any, any, any>;
}>;
declare const updateSeoPage: (data: IUpdateSeoPage) => Promise<{
    data: any;
}>;
declare const deleteSeoPage: (pageId: string) => Promise<{
    data: any;
}>;
declare const activeSeoPage: (data: IActiveSeoPage) => Promise<{
    data: any;
}>;
declare const listSeoPage: (data: IListSeoPage) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const listAllSeoPage: () => Promise<{
    data: any[];
}>;
export { createSeoPage, updateSeoPage, deleteSeoPage, activeSeoPage, listSeoPage, listAllSeoPage };
