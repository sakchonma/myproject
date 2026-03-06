import { IVotingContestPull, IVotingContest, IVotingContestByAddressOwner, IVotingContestByProjectId } from "../types/votingContest";
import mongoose from "mongoose";
declare const addProjectToVotingContest: (data: IVotingContestPull) => Promise<{
    data: {
        _id: string | mongoose.Types.ObjectId | mongoose.Schema.Types.ObjectId;
        address: string;
        projectId: string | mongoose.Types.ObjectId | mongoose.Schema.Types.ObjectId;
        statusPush: boolean;
        message: string;
    };
}>;
declare const deleteProjectToVotingContest: (data: IVotingContestPull) => Promise<{
    data: {
        _id: string | mongoose.Types.ObjectId | mongoose.Schema.Types.ObjectId;
        address: string;
        projectId: string | mongoose.Types.ObjectId | mongoose.Schema.Types.ObjectId;
        statusPull: boolean;
        message: string;
    };
}>;
declare const votingContestList: (data: IVotingContest) => Promise<{
    data: any[];
}>;
declare const votingContestByProjectId: (data: IVotingContestByProjectId) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const votingContestByAddressOwner: (data: IVotingContestByAddressOwner) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: string[];
}>;
export { addProjectToVotingContest, deleteProjectToVotingContest, votingContestList, votingContestByProjectId, votingContestByAddressOwner };
