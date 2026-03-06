import { ICreateKYC, IClaimProject, IVerifyProject, ISendMailVerify } from "../../types/claim";
declare const createKYC: (data: ICreateKYC) => Promise<{
    data: {
        message: string;
    };
}>;
declare const claimProject: (data: IClaimProject) => Promise<{
    data: {
        message: string;
    };
}>;
declare const verifyProject: (data: IVerifyProject) => Promise<{
    data: {
        statusVerify: any;
        statusClaim: any;
    };
}>;
declare const sendMailVerify: (data: ISendMailVerify) => Promise<{
    data: {
        idVerify: any;
        sendEmail: boolean;
    };
}>;
export { createKYC, claimProject, verifyProject, sendMailVerify };
