import { IBetTournamentCreate, IBetTournamentUpdate, IBetTournamentList, IBetTeamWin, IBetUpdateStatus } from "../../types/betTournament";
declare const createBetTour: (data: IBetTournamentCreate) => Promise<{
    data: any;
}>;
declare const updateBetTour: (data: IBetTournamentUpdate) => Promise<{
    data: any;
}>;
declare const listBetTour: (data: IBetTournamentList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const setTeamWin: (data: IBetTeamWin) => Promise<{
    data: {
        userWin: any;
        userLose: any;
    };
}>;
declare const updateStatusBetTournament: (data: IBetUpdateStatus) => Promise<{
    data: {
        active: Boolean;
    };
}>;
export { setTeamWin, createBetTour, updateBetTour, listBetTour, updateStatusBetTournament };
