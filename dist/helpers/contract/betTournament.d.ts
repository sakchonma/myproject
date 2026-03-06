declare const createBettingTournament: (roundId: string, endTime: number, entityIds: Array<string>) => Promise<unknown>;
declare const setTournamentWinner: (roundId: string, entityIds: string) => Promise<unknown>;
declare const getUserTournamentClaimableReward: (roundId: string, userAddress: string) => Promise<unknown>;
declare const getTournamentInfo: (tournamentId: string) => Promise<unknown>;
export { createBettingTournament, setTournamentWinner, getUserTournamentClaimableReward, getTournamentInfo };
