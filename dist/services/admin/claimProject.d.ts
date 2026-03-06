import { ISendEmailClaim } from "../../types/claimProject";
declare const sendEmailClaimToOwnerProject: (data: ISendEmailClaim) => Promise<{
    data: {
        message: string;
        sendEmail: boolean;
    };
}>;
export { sendEmailClaimToOwnerProject, };
