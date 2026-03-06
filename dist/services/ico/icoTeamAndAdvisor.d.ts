import { IIcoTeamAndAdvisorList } from "../../types/icoTemAndAdvisor";
declare const listIcoTeamAndAdvisor: (data: IIcoTeamAndAdvisorList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
export { listIcoTeamAndAdvisor, };
