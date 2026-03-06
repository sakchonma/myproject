export interface ICreateStaked {
    projectId: string;
    address?: string;
    title?: string;
    description?: string;
    startDate: number;
    endDate: number;
    userStakeLimit: number;
    poolStakeLimit: number;
    percentage: number;
}
export interface IListStaked {
    projectId?: string;
    address?: string;
    title?: string;
    sort?: string;
    page: number;
    limit: number;
    tags?: string;
}
export interface IListOwnerStaked {
    projectTempId?: string;
    address?: string;
    title?: string;
    sort?: string;
    page: number;
    limit: number;
    tags?: string;
}
export interface IDetailStaked {
    stakingId: string;
    address?: string;
}
export interface IUpdateStaked {
    stakingId: string;
    address?: string;
    title?: string;
    description?: string;
}
export interface ISaveRewardStaked {
    stakingId: string;
    isAddPoolReward: boolean;
    address?: string;
}
export interface ISaveWithdrawStaked {
    stakingId: string;
    isWithdraw: boolean;
    address?: string;
}
export interface IListAllStaked extends Partial<Pick<IListStaked, "sort" | "page" | "limit">> {
    tags?: string;
    title?: string;
}
export interface IDepositStaking {
    address?: string;
    stakingId?: string;
    amount?: number;
}
export interface IListMyStaked {
    address?: string;
    sort?: string;
    page: number;
    limit: number;
}
export interface IListStakedByProject {
    projectId?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IUpdateTime {
    stakingId?: string;
    time?: number;
}
