import { FundraisingProject } from "../types/projectFundraising";
export declare const getListProjectFundraisingByDateRadis: (nameRadis: string) => Promise<any>;
export declare const getListFundraisingByDate: () => Promise<{
    data: any;
}>;
export declare const getListProjectFundraisingByRaisedRadis: (nameRadis: string) => Promise<any>;
export declare const getListFundraisingByRaised: () => Promise<{
    data: FundraisingProject[];
    status?: undefined;
    message?: undefined;
} | {
    status: string;
    message: string;
    data?: undefined;
}>;
export declare const getListInvestorInvestProjectRadis: (nameRadis: string) => Promise<any>;
export declare const getListInvestorInvestProject: () => Promise<{
    data: any[];
    status?: undefined;
    message?: undefined;
} | {
    status: string;
    message: string;
    data?: undefined;
}>;
