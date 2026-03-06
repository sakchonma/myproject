import { ICreateStableCoin, IUpdateStableCoin, IListStableCoin, IDeleteStableCoin, IUpdateStatusStableCoin } from "../../types/stableCoin";
declare const createStableCoin: (data: ICreateStableCoin) => Promise<{
    data: any;
}>;
declare const updateStableCoin: (data: IUpdateStableCoin) => Promise<{
    data: any;
}>;
declare const listStableCoin: (data: IListStableCoin) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const deleteStableCoin: (data: IDeleteStableCoin) => Promise<{
    data: {
        message: string;
    };
}>;
declare const addStableCoin: () => Promise<{
    data: {
        message: string;
    };
}>;
declare const updateStatusStableCoin: (data: IUpdateStatusStableCoin) => Promise<{
    data: {
        _id: any;
        isActive: any;
        message: string;
    };
}>;
export { createStableCoin, updateStableCoin, listStableCoin, deleteStableCoin, addStableCoin, updateStatusStableCoin };
