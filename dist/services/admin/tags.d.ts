import { ICreatTag, IDeleteTag, IGetDataTag, IUpdateTag } from "../../types/tags";
declare const createTag: (data: ICreatTag) => Promise<{
    data: {
        id: any;
        name: string;
        active: boolean;
    };
}>;
declare const updateTag: (data: IUpdateTag) => Promise<{
    data: {
        id: any;
        name: any;
        active: any;
        updatedAt: any;
    };
}>;
declare const getListDataTag: (data: IGetDataTag) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const deleteTag: (data: IDeleteTag) => Promise<{
    data: {
        id: any;
        name: any;
        active: any;
    };
}>;
export { createTag, updateTag, getListDataTag, deleteTag };
