import { ICreatePackage, IDeletePackage, IGetPackageList, IUpdatePackage, IUpdateStatusPackage } from "../../types/packageList";
declare const createPackage: (data: ICreatePackage) => Promise<{
    data: {
        type: any;
        title: any;
        description: any;
        price: any;
        isFree: boolean;
        limitVote: any;
        limitComment: any;
        limitBanner: any;
        createdAt: any;
    };
}>;
declare const updatePackage: (data: IUpdatePackage) => Promise<{
    data: {
        type: any;
        title: any;
        price: any;
        isFree: any;
        limitBanner: any;
        description: any;
        updatedAt: any;
    };
}>;
declare const deletePackage: (data: IDeletePackage) => Promise<{
    data: {
        delete: boolean;
    };
}>;
declare const getPackageList: (data: IGetPackageList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const updateStatusPackage: (data: IUpdateStatusPackage) => Promise<{
    data: {
        active: boolean;
    };
}>;
export { createPackage, updatePackage, deletePackage, getPackageList, updateStatusPackage };
