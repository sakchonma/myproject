import { IClaimProject } from "../types/claimProject";
declare const claimProject: (data: IClaimProject) => Promise<{
    data: {
        projectId: any;
        projectNameToken: any;
        projectClaimId: any;
        statusClaim: any;
        projectTemp: any;
    };
}>;
export { claimProject };
