import { IQueryRewardHistory } from "../types/vote";
import mongoose from "mongoose";
export declare const setDetailHistory: (arrayDataHistory: any) => Promise<{
    type: any;
    startTimeAt: number;
    endTimeAt: number;
    claimDate: number;
    countProject: any;
    reward: number;
    project: any[];
}>;
export declare const queryHistory: (data: IQueryRewardHistory) => ({
    $match: {
        profile: mongoose.Types.ObjectId;
        isWithdraw: boolean;
    };
    $group?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $group: {
        _id: string;
        reward: {
            $sum: string;
        };
        rewardVote: {
            $sum: string;
        };
        rewardComment: {
            $sum: string;
        };
        sumProject: {
            $sum: number;
        };
        claimAt: {
            $first: string;
        };
    };
    $match?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $lookup: {
        from: string;
        localField: string;
        foreignField: string;
        as: string;
    };
    $match?: undefined;
    $group?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $unwind: string;
    $match?: undefined;
    $group?: undefined;
    $lookup?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $project: {
        _id: string;
        reward: string;
        rewardVote: string;
        rewardComment: string;
        sumProject: string;
        type: string;
        claimAt: {
            $toLong: string;
        };
    };
    $match?: undefined;
    $group?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
    $sort?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $sort: Object;
    $match?: undefined;
    $group?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $skip: number;
    $match?: undefined;
    $group?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $limit?: undefined;
} | {
    $limit: number;
    $match?: undefined;
    $group?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $skip?: undefined;
})[];
export declare const queryHistoryCount: (data: IQueryRewardHistory) => ({
    $match: {
        profile: mongoose.Types.ObjectId;
        isWithdraw: boolean;
    };
    $group?: undefined;
    $count?: undefined;
} | {
    $group: {
        _id: string;
    };
    $match?: undefined;
    $count?: undefined;
} | {
    $count: string;
    $match?: undefined;
    $group?: undefined;
})[];
