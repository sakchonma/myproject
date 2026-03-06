import { ObjectId, Schema, Types } from "mongoose";
export interface IArrayTeam {
    _id?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
}
export interface IBetTournamentCreate {
    nameTournament?: String;
    urlVideo?: String;
    team?: Array<IArrayTeam>;
    startAt?: number;
    endAt?: number;
    image?: String;
    imageToken?: String;
    round?: String;
    competition?: String;
    description?: String;
    descriptionVideo?: String;
    titleVideo?: String;
}
export interface IBetTournamentUpdate {
    betTournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    nameTournament?: String;
    urlVideo?: String;
    team?: Array<IArrayTeam>;
    startAt?: number;
    endAt?: number;
    image?: String;
    imageToken?: String;
    round?: String;
    competition?: String;
    description?: String;
    descriptionVideo?: String;
    titleVideo?: String;
}
export interface IBetTournamentList {
    page?: number;
    limit?: number;
    sort?: string;
    active?: Boolean;
}
export interface IBetTournamentChoose {
    betTournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    teamId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
    amount?: number;
}
export interface IBetTeamWin {
    betTournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    teamId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IBetReward {
    address?: String;
}
export interface IBetDetail {
    betTournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
}
export interface IBetUpdateStatus {
    betTournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    active?: Boolean;
}
export interface IQueryActiveList {
    active?: Boolean;
}
