declare const commentForContestEntry: (contestId: string, projectId: string, userAddress: string, message: string) => Promise<unknown>;
declare const getCommentInfo: (contestId: string, projectId: string, userAddress: string) => Promise<unknown>;
export { commentForContestEntry, getCommentInfo };
