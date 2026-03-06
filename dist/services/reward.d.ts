import { IListReward, IWithdrawReward, IListRewardHistory, IDetailRewardHistory } from "../types/vote";
declare const listReward: (data: IListReward) => Promise<{
    data: any[];
}>;
declare const withdrawReward: (data: IWithdrawReward) => Promise<{
    data: any[];
}>;
declare const listHistory: (data: IListRewardHistory) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailHistory: (data: IDetailRewardHistory) => Promise<{
    data: {
        type: any;
        startTimeAt: number;
        endTimeAt: number;
        claimDate: number;
        countProject: any;
        reward: number;
        project: any[];
    };
}>;
export { listHistory, listReward, withdrawReward, detailHistory };
