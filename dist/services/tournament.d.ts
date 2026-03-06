import { ICreateTournament, IUpdateTournament, IOwnerTourList, IDetailTournament, IAddParticipant, IDeleteParticipant, IStartParticipant, ISetPointStage, IBetTourChoose, IListTournamentReward, ISetCurrentRound, ICheckRegister, IListTablePointsScored } from "../types/tournament";
declare const createTournament: (data: ICreateTournament) => Promise<{
    data: any;
}>;
declare const updateTournament: (data: IUpdateTournament) => Promise<{
    data: any;
}>;
declare const listOwnerTournament: (data: IOwnerTourList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listTournament: (data: IOwnerTourList) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
declare const addParticipant: (data: IAddParticipant) => Promise<{
    data: any;
}>;
declare const listParticipant: (data: IDetailTournament) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const deleteParticipant: (data: IDeleteParticipant) => Promise<{
    data: {
        delete: boolean;
    };
}>;
declare const startTournament: (data: IStartParticipant) => Promise<{
    data: {
        stage: any[];
        table: any[];
        isStart: any;
    } | {
        stage: {
            stage: any;
            arrayMatch: any;
        };
        table: any[];
        isStart: any;
    } | {
        stage: any[];
        table?: undefined;
        isStart: any;
    } | {
        statusGen: boolean;
        isStart: any;
    };
}>;
declare const cancelTournament: (data: IStartParticipant) => Promise<{
    data: any;
}>;
declare const setTeamWinTournament: (data: ISetPointStage) => Promise<{
    data: {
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
    };
}>;
declare const setCurrentRound: (data: ISetCurrentRound) => Promise<{
    data: any;
}>;
declare const payTeamWinTournament: (data: IDetailTournament) => Promise<{
    data: any[];
}>;
declare const detailTournament: (data: IDetailTournament) => Promise<{
    data: {
        stage: any[];
        table: any[];
        contractBetting: any;
        contractTournament: any;
        detail: any;
    } | {
        stage: {
            stage: any;
            arrayMatch: any;
        };
        table: any[];
        contractBetting: any;
        contractTournament: any;
        detail: any;
    } | {
        stage: any[];
        table: any[];
        contractBetting: any;
        contractTournament: any;
        detail: any;
    } | {
        stage: any[];
        table?: undefined;
        contractBetting: any;
        contractTournament: any;
        detail: any;
    };
}>;
declare const listWinTournament: (data: IDetailTournament) => Promise<{
    data: {
        detail: {
            teamWin: any[];
        };
    };
}>;
declare const chooseTeamTournament: (data: IBetTourChoose) => Promise<{
    data: any;
}>;
declare const getListRewardTournament: (data: IListTournamentReward) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
} | {
    data: {
        count: number;
        current: number;
        limit: number;
        data: any;
    };
    count?: undefined;
    current?: undefined;
    limit?: undefined;
}>;
declare const withdrawRewardTournament: (data: IBetTourChoose) => Promise<{
    data: {
        massage: string;
    };
}>;
declare const closeBetTournament: (data: ISetPointStage) => Promise<{
    data: {
        isStart: boolean;
    };
    isStart?: undefined;
} | {
    isStart: boolean;
    data?: undefined;
}>;
declare const checkRegister: (data: ICheckRegister) => Promise<{
    data: {
        isRegister: boolean;
    };
}>;
declare const listStageRound: (tournamentId: string, round: number) => Promise<{
    currentRound: any;
    maxRound: any;
    data: any[];
}>;
declare const listTablePointsScored: (data: IListTablePointsScored) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const getStageRound: (tournamentId: string) => Promise<{
    data: any[];
}>;
export { createTournament, updateTournament, listOwnerTournament, listTournament, addParticipant, deleteParticipant, detailTournament, startTournament, listParticipant, setTeamWinTournament, listWinTournament, payTeamWinTournament, cancelTournament, chooseTeamTournament, getListRewardTournament, withdrawRewardTournament, closeBetTournament, setCurrentRound, checkRegister, listStageRound, listTablePointsScored, getStageRound };
