import { IListStaked, IDetailStaked, IListAllStaked, IDepositStaking, IListMyStaked, IListStakedByProject } from "../../types/ownerStaked";
declare const listStaked: (data: IListStaked) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const detailStaked: (data: IDetailStaked) => Promise<{
    data: any;
}>;
declare const listAllStaked: (data: IListAllStaked) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMyStaking: (data: IListMyStaked) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const depositStaking: (data: IDepositStaking) => Promise<{
    data: any;
}>;
declare const detailMyStaked: ({ stakingId, address }: IDetailStaked) => Promise<{
    data: any;
}>;
declare const withdrawMystaked: ({ stakingId, address }: IDetailStaked) => Promise<{
    data: {
        success: boolean;
    };
}>;
declare const listStakedByProject: (data: IListStakedByProject) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
export { listStaked, detailStaked, listAllStaked, listMyStaking, depositStaking, detailMyStaked, withdrawMystaked, listStakedByProject };
