export interface IListFeature {
    sort?: string;
    page?: number;
    limit?: number;
}
export interface ICreateFeature {
    name?: string;
    isOpenApi?: boolean;
}
export interface IUpdateFeature {
    featureId?: string;
    name?: string;
    isOpenApi?: boolean;
}
