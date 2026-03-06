declare const voteForContestEntry: (contestId: string, projectId: string, userAddress: string, scores: number) => Promise<unknown>;
declare const getVoteInfo: (contestId: string, projectId: string, userAddress: string) => Promise<unknown>;
export { voteForContestEntry, getVoteInfo };
