import { IRoadmapTempList, IApprove, IRoadmapSwap } from "../../../types/roadmap";
declare const listRoadmap: (data: IRoadmapTempList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const approveRoadmap: (data: IApprove) => Promise<{
    data: any[];
}>;
declare const roadmapSwap: (data: IRoadmapSwap) => Promise<{
    data: any;
}>;
export { listRoadmap, approveRoadmap, roadmapSwap };
