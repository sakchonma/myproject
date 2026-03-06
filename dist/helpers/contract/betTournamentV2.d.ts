declare const createBettingTournament: (stageId: string, addressOwner: string, entityIds: Array<string>, contractBetting: string) => Promise<unknown>;
declare const closeBettingTournament: (stageId: string, contractBetting: string) => Promise<unknown>;
declare const setTournamentWinner: (stageId: string, entityIds: string, contractBetting: string) => Promise<unknown>;
declare const getUserTournamentClaimableReward: (stageId: string, userAddress: string, contractBetting: string) => Promise<unknown>;
declare const batchCreateBettingTournament: (data: any, contractBetting: any) => Promise<unknown>;
export { createBettingTournament, setTournamentWinner, getUserTournamentClaimableReward, closeBettingTournament, batchCreateBettingTournament };
