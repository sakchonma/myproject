declare const getPoolStakeTotal: (stakedId: string, stakingAddress: string, abi: string) => Promise<any>;
declare const getPercentage: (stakedId: string, stakingAddress: string, abi: string) => Promise<number>;
export { getPoolStakeTotal, getPercentage };
