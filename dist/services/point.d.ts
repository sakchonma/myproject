import { IListPointHistory } from "../types/point";
declare const listPointHistory: (data: IListPointHistory) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { listPointHistory, };
