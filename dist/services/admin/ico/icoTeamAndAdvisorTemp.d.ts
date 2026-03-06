import { IApprove, IDetailIcoTeamAndAdvisor, IIcoTeamAndAdvisorTempList } from "../../../types/icoTemAndAdvisor";
declare const approveIcoTeamAndAdvisorTemp: (data: IApprove) => Promise<{
    data: any[];
}>;
declare const detailIcoTeamAndAdvisorTemp: (data: IDetailIcoTeamAndAdvisor) => Promise<{
    data: any;
}>;
declare const listIcoTeamAndAdvisorTemp: (data: IIcoTeamAndAdvisorTempList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { approveIcoTeamAndAdvisorTemp, detailIcoTeamAndAdvisorTemp, listIcoTeamAndAdvisorTemp, };
