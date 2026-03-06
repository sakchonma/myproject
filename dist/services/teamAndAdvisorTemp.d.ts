import { ICreateTeamAndAdvisor, IUpdateTeamAndAdvisor, ITeamAndAdvisorTempList, IDeleteTeamAndAdvisor } from "../types/teamAndAdvisor";
declare const createTeamAndAdvisor: (data: ICreateTeamAndAdvisor) => Promise<{
    data: {
        _id: any;
        projectTemp: any;
        name: any;
        profileImg: any;
        position: any;
        contacts: any;
        index: any;
        statusApprove: any;
    };
}>;
declare const updateTeamAndAdvisor: (data: IUpdateTeamAndAdvisor) => Promise<{
    data: {
        _id: any;
        projectTemp: any;
        name: any;
        profileImg: any;
        position: any;
        contacts: any;
        index: Number;
        statusApprove: any;
    };
}>;
declare const listTeamAndAdvisor: (data: ITeamAndAdvisorTempList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const deleteTeamAndAdvisor: (data: IDeleteTeamAndAdvisor) => Promise<{
    data: {
        _id: any;
        projectTemp: any;
        name: any;
        profileImg: any;
        position: any;
        contacts: any;
        statusApprove: any;
        index: any;
        wantDelete: any;
        isDelete: boolean;
    };
}>;
export { createTeamAndAdvisor, updateTeamAndAdvisor, listTeamAndAdvisor, deleteTeamAndAdvisor };
