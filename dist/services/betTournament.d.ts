import { IBetTournamentChoose, IBetTournamentList, IBetReward, IBetDetail } from "../types/betTournament";
declare const listBetTour: (data: IBetTournamentList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const chooseTeam: (data: IBetTournamentChoose) => Promise<{
    data: any;
}>;
declare const listRewardBet: (data: IBetReward) => Promise<{
    data: any[];
}>;
declare const detailBetTour: (data: IBetDetail) => Promise<{
    data: any;
}>;
export { chooseTeam, listBetTour, listRewardBet, detailBetTour, };
