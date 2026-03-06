declare const createStakingContract: (tokenAddress: string, startDate: number, endDate: number, userStakeLimit: number, poolStakeLimit: number, percentage: number, stakingOwner: string, chain: string, feature: string) => Promise<unknown>;
declare const getOwnerStakedCreated: (fromBlock: any, chain: any, feature: any) => Promise<unknown>;
declare const calculateReward: (poolStakeLimit: number, percentage: number, duration: number, chain: string, feature: string) => Promise<unknown>;
export { createStakingContract, getOwnerStakedCreated, calculateReward };
