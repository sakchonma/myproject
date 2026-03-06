import { IGetVoteProject, IListUser, IVoteCreat } from "../types/vote";
import mongoose from "mongoose";
declare const createVote: (data: IVoteCreat) => Promise<{
    data: {
        votingContest: any;
        numberVote: any;
        project: any;
        voteTokenAnalyze: any;
        voteRoadmap: any;
        voteMarketing: any;
        votePaper: any;
        voteSocial: any;
        voteProdWeb: any;
        voteDevAdvisor: any;
        voteUserVolume: any;
    };
}>;
declare const getVoteProjectAnalytics: (data: IGetVoteProject) => Promise<{
    data: {
        projectName: any;
        avgPoint: any;
        percentDevAdvisor: any;
        percentMarketing: any;
        percentPaper: any;
        percentProdWeb: any;
        percentRoadmap: any;
        percentSocial: any;
        percentTokenAnalyze: any;
        percentUserVolume: any;
        pointDevAdvisor: any;
        pointMarketing: any;
        pointPaper: any;
        pointProdWeb: any;
        pointRoadmap: any;
        pointSocial: any;
        pointTokenAnalyze: any;
        pointUserVolume: any;
        numberVote: any;
    };
}>;
declare const voteBuildJoin: (project: string, isVerifyJudges: any) => ({
    $match: {
        project: mongoose.Types.ObjectId;
        isVerifyJudges?: undefined;
    };
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
} | {
    $lookup: {
        from: string;
        localField: string;
        foreignField: string;
        as: string;
    };
    $match?: undefined;
    $unwind?: undefined;
    $project?: undefined;
} | {
    $unwind: string;
    $match?: undefined;
    $lookup?: undefined;
    $project?: undefined;
} | {
    $project: {
        _id: number;
        isVerifyJudges: string;
        project: number;
        avgVote: number;
        voteDevAdvisor: number;
        voteMarketing: number;
        votePaper: number;
        voteProdWeb: number;
        voteRoadmap: number;
        voteSocial: number;
        voteTokenAnalyze: number;
        voteUserVolume: number;
        createdAt: {
            $toLong: string;
        };
        numberVote: number;
        profile: {
            name: number;
            address: number;
            image: number;
            role: number;
        };
    };
    $match?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
} | {
    $match: {
        isVerifyJudges: any;
        project?: undefined;
    };
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
})[] | ({
    $match: {
        project: mongoose.Types.ObjectId;
        isVerifyJudges?: undefined;
    };
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
} | {
    $lookup: {
        from: string;
        localField: string;
        foreignField: string;
        as: string;
    };
    $match?: undefined;
    $unwind?: undefined;
    $project?: undefined;
} | {
    $unwind: string;
    $match?: undefined;
    $lookup?: undefined;
    $project?: undefined;
} | {
    $project: {
        _id: number;
        isVerifyJudges: string;
        project: number;
        avgVote: number;
        voteDevAdvisor: number;
        voteMarketing: number;
        votePaper: number;
        voteProdWeb: number;
        voteRoadmap: number;
        voteSocial: number;
        voteTokenAnalyze: number;
        voteUserVolume: number;
        numberVote: number;
        createdAt: {
            $toLong: string;
        };
        profile: {
            name: number;
            address: number;
            image: number;
            role: number;
            email: number;
        };
    };
    $match?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
} | {
    $match: {
        isVerifyJudges: {
            $ne: boolean;
        };
        project?: undefined;
    };
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
})[] | ({
    $match: {
        project: mongoose.Types.ObjectId;
    };
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
} | {
    $lookup: {
        from: string;
        localField: string;
        foreignField: string;
        as: string;
    };
    $match?: undefined;
    $unwind?: undefined;
    $project?: undefined;
} | {
    $unwind: string;
    $match?: undefined;
    $lookup?: undefined;
    $project?: undefined;
} | {
    $project: {
        _id: number;
        avgVote: number;
        project: number;
        voteDevAdvisor: number;
        voteMarketing: number;
        votePaper: number;
        voteProdWeb: number;
        voteRoadmap: number;
        voteSocial: number;
        voteTokenAnalyze: number;
        voteUserVolume: number;
        numberVote: number;
        createdAt: {
            $toLong: string;
        };
        profile: {
            name: number;
            address: number;
            image: number;
            role: number;
            email: number;
        };
    };
    $match?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
})[];
declare const voteCountBuildJoin: (project: string, isVerifyJudges: any) => ({
    $match: {
        project: mongoose.Types.ObjectId;
        isVerifyJudges?: undefined;
    };
    $lookup?: undefined;
    $unwind?: undefined;
    $count?: undefined;
} | {
    $lookup: {
        from: string;
        localField: string;
        foreignField: string;
        as: string;
    };
    $match?: undefined;
    $unwind?: undefined;
    $count?: undefined;
} | {
    $unwind: string;
    $match?: undefined;
    $lookup?: undefined;
    $count?: undefined;
} | {
    $match: {
        isVerifyJudges: any;
        project?: undefined;
    };
    $lookup?: undefined;
    $unwind?: undefined;
    $count?: undefined;
} | {
    $count: string;
    $match?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
})[];
declare const listUserProject: (data: IListUser) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: string[];
}>;
export { createVote, getVoteProjectAnalytics, listUserProject, voteBuildJoin, voteCountBuildJoin };
