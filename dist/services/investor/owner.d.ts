import { IInviteInvestor, IListInvestor, IDetailInvestor, IListInvestorEventByOwner, IUpdateStatusInvestorProvider, IDetailInvestorEventByOwner, IApproveInvestorOwner, IPinInvestorEventOwner, IDetailInvestorProvider, IListInvestorProvider, IPinInvestorProviderOwner, IUpdateIsDoneInvestorProviderOwner, IListInvestorProviderRequest } from "../../types/investor";
declare const inviteInvestor: (data: IInviteInvestor) => Promise<{
    data: {
        key: any;
    };
}>;
declare const listInvestor: (data: IListInvestor) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const updateIsDoneInvestorOwnerEvent: (data: IUpdateIsDoneInvestorProviderOwner) => Promise<{
    data: any;
}>;
declare const detailInvestor: (data: IDetailInvestor) => Promise<{
    data: any;
}>;
declare const listInvestorEventByOwner: (data: IListInvestorEventByOwner) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: {
        provider: any;
        event: any[];
    };
}>;
declare const updateStatusInvestorProvider: (data: IUpdateStatusInvestorProvider) => Promise<{
    data: {
        _id: any;
        project: any;
        status: any;
        updatedAt: number;
    };
}>;
declare const detailInvestorEventByOwner: (data: IDetailInvestorEventByOwner) => Promise<{
    data: any;
}>;
declare const approveInvestorOwner: (data: IApproveInvestorOwner) => Promise<{
    data: any;
}>;
declare const pinInvestorOwnerEventOwner: (data: IPinInvestorEventOwner) => Promise<{
    data: any;
}>;
declare const detailInvestorProviderOwner: (data: IDetailInvestorProvider) => Promise<{
    data: any;
}>;
declare const listInvestorProviderOwner: (data: IListInvestorProvider) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const pinInvestorOwnerProviderOwner: (data: IPinInvestorProviderOwner) => Promise<{
    data: any;
}>;
declare const listInvestorProviderRequestOwner: (data: IListInvestorProviderRequest) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { inviteInvestor, listInvestor, detailInvestor, listInvestorEventByOwner, updateStatusInvestorProvider, detailInvestorEventByOwner, approveInvestorOwner, pinInvestorOwnerEventOwner, detailInvestorProviderOwner, listInvestorProviderOwner, pinInvestorOwnerProviderOwner, updateIsDoneInvestorOwnerEvent, listInvestorProviderRequestOwner };
