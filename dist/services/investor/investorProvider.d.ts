import { ICreateInvestorProvider, IUpdateInvestorProvider, IListInvestorProvider, IDetailInvestorProvider, IListAllInvestorProviderEventByProject, IListInvestorProviderByKey } from "../../types/investorProvider";
declare const createInvestorProvider: (data: ICreateInvestorProvider) => Promise<{
    data: any;
}>;
declare const updateInvestorProvider: (data: IUpdateInvestorProvider) => Promise<{
    data: {
        data: any;
    };
}>;
declare const listInvestorProvider: (data: IListInvestorProvider) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const detailInvestorProvider: (data: IDetailInvestorProvider) => Promise<{
    data: any;
}>;
declare const listAllInvestorProviderEventByProject: (data: IListAllInvestorProviderEventByProject) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listInvestorProviderByKey: (data: IListInvestorProviderByKey) => Promise<{
    data: any;
}>;
export { createInvestorProvider, updateInvestorProvider, listInvestorProvider, detailInvestorProvider, listAllInvestorProviderEventByProject, listInvestorProviderByKey };
