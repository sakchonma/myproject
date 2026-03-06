import { IDetailStakedUPO, IListMyStaked, IListStaked, IDepositStaked, IGetCountMyStaked } from "../types/stakedUPO";
import mongoose from "mongoose";
declare const listStaked: (data: IListStaked) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const depositStaked: (data: IDepositStaked) => Promise<{
    data: mongoose.Document<any, any, any>;
}>;
declare const detailMyStakedUPO: (data: IDetailStakedUPO) => Promise<{
    data: any;
}>;
declare const listMyStaked: (data: IListMyStaked) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const withdrawMystakedUPO: (data: IDetailStakedUPO) => Promise<{
    data: {
        stakingUPOId: string;
        claimStatus: boolean;
    };
}>;
declare const getCountMystaked: (data: IGetCountMyStaked) => Promise<{
    data: {
        countMyStakingUPO: any;
        countMyStakingProject: any;
    };
}>;
export { listStaked, depositStaked, detailMyStakedUPO, listMyStaked, withdrawMystakedUPO, getCountMystaked };
