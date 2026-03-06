import { IListFeature, ICreateFeature, IUpdateFeature } from "../../types/feature";
declare const listFeature: (data: IListFeature) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const createFeature: (data: ICreateFeature) => Promise<{
    data: {
        message: string;
    };
}>;
declare const updateFeature: (data: IUpdateFeature) => Promise<{
    data: {
        message: string;
    };
}>;
export { listFeature, createFeature, updateFeature };
