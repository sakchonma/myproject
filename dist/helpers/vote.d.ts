declare const calculateProject: () => Promise<boolean>;
declare const voteToVotePoint: (voteId: any) => Promise<boolean>;
declare const sumVoteToSumVotePoint: (projectId: any, votingContestId: any) => Promise<0 | 1 | 2>;
export { voteToVotePoint, sumVoteToSumVotePoint, calculateProject, };
