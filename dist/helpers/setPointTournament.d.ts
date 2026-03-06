import { ISetPointStage, ISetBetWin, ICloseBet } from "../types/tournament";
export declare const setPointStage: (data: ISetPointStage) => Promise<boolean>;
export declare const setScoreSingleElimination: (data: ISetPointStage, address: String, isBet: String, contractBetting: string) => Promise<boolean>;
export declare const setScoreDoubleElimination: (data: ISetPointStage, address: String, isBet: String, contractBetting: string) => Promise<boolean>;
export declare const isFinishedAll: (tournamentId: any) => Promise<boolean>;
export declare const setPointsScored: (data: ISetPointStage, address: String, isBet: String, contractBetting: string) => Promise<boolean>;
export declare const setFreeForAll: (data: ISetPointStage, address: String, isBet: String, contractBetting: string) => Promise<boolean>;
export declare const setLeaderBoard: (data: ISetPointStage) => Promise<boolean>;
export declare const setbetWin: (data: ISetBetWin) => Promise<false | {
    userWin: any;
    userLose: any;
}>;
export declare const setCloseBet: (data: ICloseBet) => Promise<{
    isStart: boolean;
}>;
export declare const setFreeForAllForOpenApi: (data: ISetPointStage, address: String, isBet: String) => Promise<boolean>;
