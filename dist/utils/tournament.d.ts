import mongoose from "mongoose";
export declare const checkTypeGame: (typeGame: String) => Promise<boolean>;
export declare const checkTypeRegister: (typeRegister: String) => Promise<boolean>;
export declare const checkSortListTour: (sortList: String) => Promise<boolean>;
export declare const participantJoiTounament: (profile: string) => ({
    $match: {
        profile: mongoose.Types.ObjectId;
    };
    $group?: undefined;
    $project?: undefined;
} | {
    $group: {
        _id: {
            tournamentId: string;
        };
        count: {
            $sum: number;
        };
    };
    $match?: undefined;
    $project?: undefined;
} | {
    $project: {
        _id: number;
        tournamentId: string;
        count: number;
    };
    $match?: undefined;
    $group?: undefined;
})[];
export declare const setTournamentList: (data?: any) => Promise<any[]>;
export declare const setReturnUpdate: (data?: any, address?: string) => Promise<any>;
export declare const setReturnTimeForDetail: (data?: any) => Promise<any>;
export declare const setReturnListParticipant: (data?: any) => Promise<any[]>;
export declare const setReturnForOpenApi: (data?: any) => Promise<{
    stage: any[];
    table: any[];
}>;
export declare const getListTournamentRadis: (nameRadis: string) => Promise<any>;
export declare const getListTournament: () => Promise<{
    data: any[];
}>;
