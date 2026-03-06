import { IHistoryProjectList } from "../../types/projectTemp";
declare const listHistoryProject: (data: IHistoryProjectList) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
export { listHistoryProject };
