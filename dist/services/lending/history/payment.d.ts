import { IListHistoryPayment } from "../../../types/lending";
declare const listHistoryPayment: (data: IListHistoryPayment) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
export { listHistoryPayment };
