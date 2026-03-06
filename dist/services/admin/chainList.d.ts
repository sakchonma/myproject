import { ICreateChainList, IUpdateChainList, IListChainList, IDeleteChainList, IGetChainList } from "../../types/chainList";
declare const createChainList: (data: ICreateChainList) => Promise<{
    data: any;
}>;
declare const getChainList: (data: IGetChainList) => Promise<{
    data: any;
}>;
declare const updateChainList: (data: IUpdateChainList) => Promise<{
    data: any;
}>;
declare const listChainList: (data: IListChainList) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
declare const deleteChainList: (data: IDeleteChainList) => Promise<{
    data: {
        message: string;
    };
}>;
export { createChainList, updateChainList, listChainList, deleteChainList, getChainList };
