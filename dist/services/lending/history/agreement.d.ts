import { IListHistoryAgreement } from "../../../types/lending";
declare const listHistoryAgreement: (data: IListHistoryAgreement) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
export { listHistoryAgreement };
