declare const getContestInfo: (contestId: string) => Promise<unknown>;
declare const initContest: (contestId: string, startDate: number, endDate: number) => Promise<unknown>;
declare const addContestEntry: (contestId: string, projectId: string, entryVotingReward: number, entryCommentReward: number, entryRewardPerVote: number, entryRewardPerComment: number) => Promise<unknown>;
declare const adjustContest: (contestId: string, startDate: number, endDate: number) => Promise<unknown>;
export { getContestInfo, initContest, addContestEntry, adjustContest };
