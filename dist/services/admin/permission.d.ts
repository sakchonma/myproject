import { ICreatePermissionFeature, IDeletePermissionFeature, IGetPermissionFeature, IUpdatePermissionFeature, ISetActivePermissionFeature } from "../../types/permission";
import mongoose from "mongoose";
declare const createPermissionFeature: (data: ICreatePermissionFeature) => Promise<{
    data: mongoose.Document<any, any, any>;
}>;
declare const updatePermissionFeature: (data: IUpdatePermissionFeature) => Promise<{
    data: any;
}>;
declare const deletePermissionFeature: (data: IDeletePermissionFeature) => Promise<{
    data: {
        id: string | mongoose.Types.ObjectId | mongoose.Schema.Types.ObjectId;
        delete: boolean;
    };
}>;
declare const getPermissionFeature: (data: IGetPermissionFeature) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const setActivePermissionFeature: (data: ISetActivePermissionFeature) => Promise<{
    data: any;
}>;
export { createPermissionFeature, updatePermissionFeature, deletePermissionFeature, getPermissionFeature, setActivePermissionFeature };
