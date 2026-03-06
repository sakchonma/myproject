import { IListInvestorProject, IDetailInvestorProject } from "../../types/investor";
declare const listInvestorProject: (data: IListInvestorProject) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailInvestorProject: (data: IDetailInvestorProject) => Promise<{
    data: any;
}>;
export { listInvestorProject, detailInvestorProject };
