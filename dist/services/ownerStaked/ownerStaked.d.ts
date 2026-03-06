import { ICreateStaked, IUpdateStaked, ISaveRewardStaked } from "../../types/ownerStaked";
import { IListOwnerStaked, IDetailStaked, ISaveWithdrawStaked } from "../../types/ownerStaked";
declare const createStaked: (data: ICreateStaked) => Promise<{
    data: any;
}>;
declare const updateStaked: (data: IUpdateStaked) => Promise<{
    data: any;
}>;
declare const listStaked: (data: IListOwnerStaked) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailStaked: (data: IDetailStaked) => Promise<{
    data: any;
}>;
declare const setPoolRewardStaked: (data: ISaveRewardStaked) => Promise<{
    data: {
        _id: any;
        title: any;
        isAddPoolReward: any;
    };
}>;
declare const setWithdrawStaked: (data: ISaveWithdrawStaked) => Promise<{
    data: {
        _id: any;
        title: any;
        isWithdraw: any;
    };
}>;
declare const getFees: () => Promise<{
    data: {
        fees: number;
    };
}>;
export { createStaked, updateStaked, listStaked, detailStaked, setPoolRewardStaked, setWithdrawStaked, getFees };
