export interface ICreateStaked {
    title?: string;
    description?: string;
    stakingAddress?: string;
    tokenAddress?: string;
    startDate?: number;
    endDate?: number;
    userStakeLimit?: number;
    poolStakeLimit?: number;
    percentage?: number;
    duration?: number;
    abiName?: string;
    tokenSymbol?: string;
}
export interface IUpdateStaked {
    stakedId?: string;
    title?: string;
    description?: string;
    stakingAddress?: string;
    tokenAddress?: string;
    startDate?: number;
    endDate?: number;
    userStakeLimit?: number;
    poolStakeLimit?: number;
    percentage?: number;
    duration?: number;
    abiName?: string;
    tokenSymbol?: string;
}
export interface IListStaked {
    page?: number;
    limit?: number;
    sort?: string;
    sortAsc?: boolean;
}
export interface IDepositStaked {
    address?: string;
    stakedId?: string;
    amount?: number;
}
export interface IUpdateFromContract {
    startAt?: number;
    endAt?: number;
}
export interface IListMyStaked {
    page?: number;
    limit?: number;
    address?: string;
}
export interface IDetailStakedUPO {
    stakingUPOId: string;
    address?: string;
}
export interface IGetCountMyStaked {
    userId: string;
}
