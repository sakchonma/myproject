import { IListEvent } from "../types/event";
declare const listEvent: (data: IListEvent) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
export { listEvent, };
