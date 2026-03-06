declare const getContestUserParticipation: (contestId: string, address: string) => Promise<unknown>;
declare const getContestUserReward: (contestId: string, address: string) => Promise<unknown>;
declare const claimUserContestReward: (contestId: string, address: string) => Promise<unknown>;
export { getContestUserReward, getContestUserParticipation, claimUserContestReward, };
