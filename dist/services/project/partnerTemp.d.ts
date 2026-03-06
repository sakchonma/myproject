import { ICreatePartner, IPartnerTempList, IUpdatePartner, IDeletePartner } from "../../types/partner";
declare const createPartner: (data: ICreatePartner) => Promise<{
    data: {
        _id: any;
        projectTemp: any;
        name: any;
        urlContract: any;
        logo: any;
        index: any;
        statusApprove: any;
    };
}>;
declare const updatePartner: (data: IUpdatePartner) => Promise<{
    data: {
        _id: any;
        projectTemp: any;
        name: any;
        urlContract: any;
        logo: any;
        index: Number;
        statusApprove: any;
    };
}>;
declare const listPartner: (data: IPartnerTempList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const deletePartner: (data: IDeletePartner) => Promise<{
    data: {
        _id: any;
        projectTemp: any;
        name: any;
        urlContract: any;
        logo: any;
        statusApprove: any;
        index: any;
        wantDelete: any;
        isDelete: boolean;
    };
}>;
export { createPartner, updatePartner, listPartner, deletePartner, };
