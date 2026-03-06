export declare const genStage: (tournamentId: String, maxRound: number) => Promise<{
    stage: any[];
    table: any[];
} | {
    stage: {
        stage: any;
        arrayMatch: any;
    };
    table: any[];
} | {
    stage: any[];
    table?: undefined;
} | {
    statusGen: boolean;
}>;
export declare const setRoundSingleElimination: (randomSeed: any, arrayMatch: any, indexMatch: number, tournamentId: String, countRound: number, countMath: number) => Promise<{
    randomSeed: any;
    indexMatch: number;
    arrayMatch: any;
    countRound: number;
    calMatch: number;
}>;
export declare const genStageSingleElimination: (tournamentId: String, arrayParticipant: any, address: String, isBet: String, contractBetting: string) => Promise<{
    stage: any[];
    table: any[];
} | {
    stage: {
        stage: any;
        arrayMatch: any;
    };
    table: any[];
} | {
    stage: any[];
    table: any[];
} | {
    stage: any[];
    table?: undefined;
}>;
export declare const genStageDoubleElimination: (tournamentId: String, arrayParticipant: any, address: String, isBet: String, contractBetting: string) => Promise<{
    stage: any[];
    table: any[];
} | {
    stage: {
        stage: any;
        arrayMatch: any;
    };
    table: any[];
} | {
    stage: any[];
    table: any[];
} | {
    stage: any[];
    table?: undefined;
}>;
export declare const genStagePointsScored: (tournamentId: String, arrayParticipant: Array<any>, address: String, isBet: String, contractBetting: String) => Promise<{
    stage: any[];
    table: any[];
} | {
    stage: {
        stage: any;
        arrayMatch: any;
    };
    table: any[];
} | {
    stage: any[];
    table: any[];
} | {
    stage: any[];
    table?: undefined;
}>;
export declare const genStageFreeForAll: (tournamentId: String, arrayParticipant: any, address: String, isBet: String, contractBetting: string) => Promise<{
    stage: any[];
    table: any[];
} | {
    stage: {
        stage: any;
        arrayMatch: any;
    };
    table: any[];
} | {
    stage: any[];
    table: any[];
} | {
    stage: any[];
    table?: undefined;
}>;
export declare const genStageLeaderBoard: (tournamentId: String, arrayParticipant: any, maxRound: number, address: String, isBet: String, contractBetting: string) => Promise<{
    stage: any[];
    table: any[];
} | {
    stage: {
        stage: any;
        arrayMatch: any;
    };
    table: any[];
} | {
    stage: any[];
    table: any[];
} | {
    stage: any[];
    table?: undefined;
}>;
export declare const getStageALL: (tournamentId: String, round: Number) => Promise<{
    stage: any[];
    table: any[];
} | {
    stage: {
        stage: any;
        arrayMatch: any;
    };
    table: any[];
} | {
    stage: any[];
    table: any[];
} | {
    stage: any[];
    table?: undefined;
}>;
export declare const listSingleElimination: (arrayMatch: any) => Promise<any[]>;
export declare const listDoubleElimination: (arrayMatch: any) => Promise<any[]>;
export declare const listPointsScored: (arrayMatch: any) => Promise<any[]>;
export declare const tablePointsScored: (tournamentId: String) => Promise<any[]>;
export declare const listFreeForAll: (arrayMatch: any) => Promise<{
    stage: any;
    arrayMatch: any;
}>;
export declare const tableLeaderBoard: (tournamentId: String, round: Number) => Promise<any[]>;
export declare const getTeamWinner: (tournamentId: String) => Promise<{
    teamWin: any[];
}>;
export declare const getWinnerLeaderBoard: (tournamentId: String, reward: any) => Promise<any[]>;
export declare const getWinnerFreeForAll: (tournamentId: string, reward: any) => Promise<any[]>;
export declare const getWinnerPointsScored: (tournamentId: string, reward: any) => Promise<any[]>;
export declare const getWinnerSingleElimination: (tournamentId: string, reward: any) => Promise<{
    participantId: {
        _id: any;
        address: any;
        profile: any;
        userInGame: any;
        nameInGame: any;
        reward: any;
    }[];
    sumPoint: number;
    rank: number;
    reward: any;
}[]>;
export declare const getWinnerDoubleElimination: (tournamentId: string, reward: any) => Promise<{
    participantId: {
        _id: any;
        address: any;
        profile: any;
        userInGame: any;
        nameInGame: any;
        reward: any;
    }[];
    sumPoint: number;
    rank: number;
    reward: any;
}[]>;
export declare const payTokenTournament: (tournamentId: string) => Promise<any[]>;
export declare const getWinnerAllType: (data: any, reward: any) => Promise<any[]>;
export declare const findMaxRound: (tournamentId: string) => Promise<any[]>;
