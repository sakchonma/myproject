import { ICreateInvestorEvent, IDetailInvestorEvent, IListInvestorEvent, IUpdateInvestorEvent } from "../../types/investorEvent";
declare const createInvestorEvent: (data: ICreateInvestorEvent) => Promise<{
    data: {
        data: any;
    };
}>;
declare const updateInvestorEvent: (data: IUpdateInvestorEvent) => Promise<{
    data: {
        data: any;
    };
}>;
declare const detailInvestorEvent: (data: IDetailInvestorEvent) => Promise<{
    data: any;
}>;
declare const listInvestorEvent: (data: IListInvestorEvent) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { createInvestorEvent, updateInvestorEvent, detailInvestorEvent, listInvestorEvent };
