import { IFundraisingList, IInvestorInvestProjectList, IFundraisingProjectDetail } from "../types/projectFundraising";
declare const listProjectFundraising: (queryParams: IFundraisingList) => Promise<{
    status: boolean;
    count: any;
    current: number;
    limit: number;
    data: any[];
} | {
    count: any;
    current: number;
    limit: number;
    data: any;
    status?: undefined;
}>;
declare const listInvestorInvestProject: (queryParams: IInvestorInvestProjectList) => Promise<{
    status: boolean;
    count: number;
    current: number;
    limit: number;
    data: {
        name: string;
        image: string;
        investedAmount: number;
    }[];
}>;
declare const fundraisingProjectDetail: (data: IFundraisingProjectDetail) => Promise<{
    status: boolean;
    message: string;
    data?: undefined;
} | {
    status: boolean;
    data: {
        _id: any;
        project: {
            name: any;
            symbol: any;
            image: any;
            description: any;
        };
        website: any;
        community: any;
        category: any;
        totalRaised: string;
        raised: any;
    };
    message?: undefined;
}>;
export { listProjectFundraising, listInvestorInvestProject, fundraisingProjectDetail };
