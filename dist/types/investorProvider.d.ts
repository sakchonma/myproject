export interface ICreateInvestorProvider {
    address: string;
    projectId: string;
    message: string;
    isUse: boolean;
    title: string;
}
export interface IUpdateInvestorProvider {
    address: string;
    investorProviderId: string;
    message: string;
    role: string;
    status: string;
    title: string;
}
export interface IListInvestorProvider {
    userId?: string;
    projectId?: string;
    sortBy?: number;
    type?: string;
    search?: string;
    status?: string;
    sort?: string;
    page: number;
    limit: number;
}
export interface IDetailInvestorProvider {
    investorProviderId?: string;
}
export interface IListAllInvestorProviderEventByProject {
    userId?: string;
    projectId?: string;
    provideId?: string;
    sort?: string;
    sortBy?: number;
    page: number;
    limit: number;
}
export interface IListInvestorProviderByKey {
    key?: string;
}
