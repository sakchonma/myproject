import { ICreateInvestorInfo, IUpdateInvestorInfo, IDetailInvestorInfo } from "../../types/investorInfo";
declare const createInvestorInfo: (data: ICreateInvestorInfo) => Promise<{
    data: any;
}>;
declare const updateInvestorInfo: (data: IUpdateInvestorInfo) => Promise<{
    data: {
        _id: any;
        addressWallet: string;
        name: string;
        contacts: import("../../types/investorInfo").IContacts[];
        information: string;
        suggestions: string;
        emailVerification: string;
        updatedAt: number;
    };
}>;
declare const detailInvestorInfo: (data: IDetailInvestorInfo) => Promise<{
    data: {
        _id: any;
        name: any;
        email: any;
        image: any;
        address: any;
        totalProjectTnvestment: any;
        totalProvide: number;
        provideDone: number;
    };
}>;
export { createInvestorInfo, updateInvestorInfo, detailInvestorInfo };
