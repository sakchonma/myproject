import { IListNotification, IUpdateNotification, IListPreviousNotification, IListTodayNotification } from "../types/notification";
declare const listNotification: (data: IListNotification) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const updateNotification: (data: IUpdateNotification) => Promise<{
    data: {
        message: string;
    };
}>;
declare const listPreviousNotification: (data: IListPreviousNotification) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listTodayNotification: (data: IListTodayNotification) => Promise<{
    data: any[];
}>;
export { listNotification, updateNotification, listPreviousNotification, listTodayNotification };
