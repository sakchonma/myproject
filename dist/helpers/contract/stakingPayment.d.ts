declare const approveStaking: (chainId: string, tokenAddress: string, startDate: number, endDate: number, userStakeLimit: number, poolStakeLimit: number, percentage: number, stakingOwner: string, fees: number) => Promise<unknown>;
export { approveStaking };
