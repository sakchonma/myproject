export interface IFundraisingList {
    page?: number;
    limit?: number;
    sort?: string;
}
export interface IInvestorInvestProjectList {
    page?: number;
    limit?: number;
}
export interface FundraisingProject {
    name: string;
    raised: {
        raised: string;
        amount: number;
    }[];
}
export interface IFundraisingProjectDetail {
    project?: string;
}
