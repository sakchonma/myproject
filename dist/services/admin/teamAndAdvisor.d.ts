import { ITeamAndAdvisorTempList, IApprove, ITeamAndAdvisorSwap } from "../../types/teamAndAdvisor";
declare const listTeamAndAdvisor: (data: ITeamAndAdvisorTempList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const approveTeamAndAdvisor: (data: IApprove) => Promise<{
    data: any[];
}>;
declare const teamAndAdvisorSwap: (data: ITeamAndAdvisorSwap) => Promise<{
    data: any;
}>;
export { listTeamAndAdvisor, approveTeamAndAdvisor, teamAndAdvisorSwap };
