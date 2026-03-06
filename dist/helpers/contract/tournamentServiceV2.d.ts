declare const createTournament: (tournamentId: string, address: string, rewardTokenAddress: string, reward: Array<number>, fees: number, contractTournament: string) => Promise<unknown>;
declare const cancleTournamentContract: (tournamentId: string, contractTournament: string) => Promise<unknown>;
declare const updateTournamentRank: (tournamentId: string, rankWinner: Array<String>, contractTournament: string) => Promise<unknown>;
declare const adminFeesWithdrawContract: () => Promise<unknown>;
export { createTournament, updateTournamentRank, cancleTournamentContract, adminFeesWithdrawContract };
