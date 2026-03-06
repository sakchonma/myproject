declare const createTournament: (tournamentId: string, address: string, reward: Array<number>, fees: number) => Promise<unknown>;
declare const cancleTournamentContract: (tournamentId: string) => Promise<unknown>;
declare const updateTournamentRank: (tournamentId: string, rankWinner: Array<String>) => Promise<unknown>;
export { createTournament, updateTournamentRank, cancleTournamentContract };
