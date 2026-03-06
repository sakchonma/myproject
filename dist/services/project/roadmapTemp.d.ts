import { ICreateRoadmap, IUpdateRoadmap, IRoadmapTempList, IDeleteRoadmap } from "../../types/roadmap";
declare const createRoadmap: (data: ICreateRoadmap) => Promise<{
    data: {
        _id: any;
        header: any;
        title: any;
        description: any;
        index: any;
        isSuccess: any;
        startDate: number;
        statusApprove: any;
    };
}>;
declare const updateRoadmap: (data: IUpdateRoadmap) => Promise<{
    data: {
        _id: any;
        header: any;
        title: any;
        description: any;
        index: any;
        isSuccess: any;
        startDate: number;
        statusApprove: any;
    };
}>;
declare const listRoadmap: (data: IRoadmapTempList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const deleteRoadmap: (data: IDeleteRoadmap) => Promise<{
    data: {
        _id: any;
        header: any;
        title: any;
        description: any;
        index: any;
        isSuccess: any;
        startDate: number;
        statusApprove: any;
        wantDelete: any;
        isDelete: boolean;
    };
}>;
export { createRoadmap, updateRoadmap, listRoadmap, deleteRoadmap };
