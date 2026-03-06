import { ICreateCondition, IUpdateCondition, IDeleteCondition, IListConditionLender, IDetailCondition, IUpdatePublishCondition } from "../../../types/lending";
declare const createCondition: (data: ICreateCondition) => Promise<{
    data: {
        message: string;
    };
}>;
declare const updateCondition: (data: IUpdateCondition) => Promise<{
    data: {
        message: string;
    };
}>;
declare const deleteCondition: (data: IDeleteCondition) => Promise<{
    data: {
        message: string;
    };
}>;
declare const listCondition: (data: IListConditionLender) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailCondition: (data: IDetailCondition) => Promise<{
    data: any;
}>;
declare const updatePublishCondition: (data: IUpdatePublishCondition) => Promise<{
    data: {
        message: string;
    };
}>;
export { createCondition, updateCondition, deleteCondition, listCondition, detailCondition, updatePublishCondition };
