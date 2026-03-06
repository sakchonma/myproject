import { IGetChainList, IListChainList } from "../types/chainList";
declare const getChainListDetail: (data: IGetChainList) => Promise<{
    data: any;
}>;
declare const listChainList: (data: IListChainList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { getChainListDetail, listChainList };
