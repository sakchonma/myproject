import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateTournament {
    address?: string;
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    nameTournament?: string;
    description?: string;
    nameGame?: string;
    typeGame?: string;
    typeRegister?: string;
    urlRegister?: string;
    startTimeForRegister?: number;
    isRequireVerifiedEmail?: Boolean;
    reward?: Array<IArrayReward>;
    limitParticipant?: number;
    thumbnail?: string;
    startTimeTournament?: number;
    bannerImg?: string;
    isBet?: string;
    maxRound?: number;
    linkArray?: Array<IArrayLink>;
    rewardTokenAddress?: string;
    rewardTokenSymbol?: string;
}
export interface IArrayReward {
    index?: number;
    amount?: number;
}
export interface IArrayLink {
    name?: string;
    link?: string;
}
export interface IUpdateTournament {
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    nameTournament?: string;
    description?: string;
    nameGame?: string;
    typeGame?: string;
    typeRegister?: string;
    urlRegister?: string;
    startTimeForRegister?: number;
    isRequireVerifiedEmail?: Boolean;
    limitParticipant?: number;
    thumbnail?: string;
    startTimeTournament?: number;
    bannerImg?: string;
    maxRound?: number;
    linkArray?: Array<IArrayLink>;
}
export interface IOwnerTourList {
    address?: string;
    typeGame?: string;
    page?: number;
    limit?: number;
    sort?: string;
    nameGame?: string;
    nameTournament?: string;
    isActive?: boolean;
    isStart?: boolean;
    isEnd?: boolean;
    isPayReward?: boolean;
    isRequireVerifiedEmail?: boolean;
}
export interface IQueryOwnerTour {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    typeGame?: string;
    page?: number;
    sort?: string;
    limit?: number;
    nameGame?: string;
    nameTournament?: string;
    $or?: any;
    active?: boolean;
    isStart?: boolean;
    isEnd?: boolean;
    isPayReward?: boolean;
    isRequireVerifiedEmail?: boolean;
    nameInGame?: string;
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    isVerify?: boolean;
}
export interface IQueryParticipant {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    typeGame?: string;
    page?: number;
    sort?: string;
    limit?: number;
    nameGame?: string;
    nameTournament?: string;
    $or?: any;
    active?: boolean;
    isStart?: boolean;
    isEnd?: boolean;
    isPayReward?: boolean;
    isRequireVerifiedEmail?: boolean;
    nameInGame?: object;
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    isVerify?: boolean;
}
export interface IDetailTournament {
    page?: number;
    sort?: string;
    sortBy?: number;
    isVerify?: boolean;
    limit?: number;
    nameInGame?: string;
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    round?: number;
    address?: string;
}
export interface IAddParticipant {
    address?: string;
    key?: string;
    userInGame?: string;
    nameInGame?: string;
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    discord?: string;
    telegram?: string;
}
export interface IDeleteParticipant {
    address?: string;
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    participantId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IStartParticipant {
    address?: string;
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface ISetPointStage {
    address?: string;
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    stageId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    score?: Array<IParticipantPoint>;
    round?: number;
    isBet?: boolean;
}
export interface IParticipantPoint {
    point?: number;
    participantId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IBetTourChoose {
    stageId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    profileId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    participantId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
    amount?: number;
}
export interface IListTournamentReward {
    page?: number;
    limit?: number;
    address?: String;
}
export interface ISetBetWin {
    isBet: boolean;
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    stageId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    winParticipantId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    contractBetting?: string;
}
export interface ICloseBet {
    isBet: boolean;
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    stageId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    contractBetting?: string;
}
export interface ISetCurrentRound {
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    currentRound?: number;
    address?: String;
}
export interface ICheckRegister {
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
}
export interface IQueryTable {
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: string;
    limit?: number;
    userInGame?: any;
    nameInGame?: any;
}
export interface IListTablePointsScored {
    tournamentId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    sort?: string;
    limit?: number;
    userInGame?: string;
    nameInGame?: string;
}
export interface IUpdateContractTournament {
    contractBetting?: string;
    contractTournament?: string;
}
