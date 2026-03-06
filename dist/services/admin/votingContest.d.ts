import { IVotingContestList, IVotingContestPull, IUpdateVotingContest } from "../../types/votingContest";
import { ISaveVotingContest, ISaveVotingContestByDate, ICreateVotingContestPackage, IGetDate } from "../../types/packageList";
declare const listVotingContest: (data: IVotingContestList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailVotingContest: (id: string) => Promise<{
    data: {
        _id: any;
        project: any[];
        type: any;
        startDate: number;
        endDate: number;
        active: any;
    };
}>;
declare const pullVotingContest: (data: IVotingContestPull) => Promise<{
    data: {
        _id: string | import("mongoose").Types.ObjectId | import("mongoose").Schema.Types.ObjectId;
        projectId: string | import("mongoose").Types.ObjectId | import("mongoose").Schema.Types.ObjectId;
        statusPull: boolean;
    };
}>;
declare const updateVotingContest: (data: IUpdateVotingContest) => Promise<{
    data: {
        project: any;
        startTimeAt: any;
        endTimeAt: any;
        active: any;
        updatedAt: any;
        _id: any;
        type: any;
    };
}>;
declare const getDateWeek: (data: IGetDate) => Promise<{
    data: any;
}>;
declare const getDateMonth: (data: IGetDate) => Promise<{
    data: any;
}>;
declare const getDateThreeMonth: (data: IGetDate) => Promise<{
    data: any;
}>;
declare const createVotingContest: (data: ISaveVotingContest) => Promise<any>;
declare const createVotingContestByDate: (data: ISaveVotingContestByDate) => Promise<{
    data: any;
}>;
declare const createVotingContestPackage: (data: ICreateVotingContestPackage) => Promise<{
    message: string;
}>;
export { listVotingContest, detailVotingContest, pullVotingContest, updateVotingContest, getDateWeek, createVotingContest, getDateMonth, getDateThreeMonth, createVotingContestByDate, createVotingContestPackage };
