import { ICreateIcoTeamAndAdvisor, IUpdateIcoTeamAndAdvisor, IDeleteIcoTeamAndAdvisor, IDetailIcoTeamAndAdvisor, IIcoTeamAndAdvisorTempList, IUpdateStatusIcoTeamAndAdvisor } from "../../types/icoTemAndAdvisor";
declare const createIcoTeamAndAdvisorTemp: (data: ICreateIcoTeamAndAdvisor) => Promise<{
    data: {
        _id: any;
        icoTemp: any;
        name: any;
        profileImg: any;
        position: any;
        contacts: any;
        index: any;
        statusApprove: any;
    };
}>;
declare const updateIcoTeamAndAdvisorTemp: (data: IUpdateIcoTeamAndAdvisor) => Promise<{
    data: {
        _id: any;
        icoTemp: any;
        name: any;
        profileImg: any;
        position: any;
        contacts: any;
        index: Number;
        statusApprove: any;
    };
}>;
declare const deleteIcoTeamAndAdvisorTemp: (data: IDeleteIcoTeamAndAdvisor) => Promise<{
    data: {
        _id: any;
        icoTemp: any;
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
declare const detailIcoTeamAndAdvisorTemp: (data: IDetailIcoTeamAndAdvisor) => Promise<{
    data: any;
}>;
declare const listIcoTeamAndAdvisorTemp: (data: IIcoTeamAndAdvisorTempList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const updateStatusIcoTeamAndAdvisorTemp: (data: IUpdateStatusIcoTeamAndAdvisor) => Promise<{
    data: any[];
}>;
export { createIcoTeamAndAdvisorTemp, updateIcoTeamAndAdvisorTemp, deleteIcoTeamAndAdvisorTemp, detailIcoTeamAndAdvisorTemp, listIcoTeamAndAdvisorTemp, updateStatusIcoTeamAndAdvisorTemp, };
