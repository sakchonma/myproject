import { ICreateServiceCharge, IUpdateServiceCharge, IUpdateActiveServiceCharge, IListAdminServiceCharge } from "../../types/serviceCharge";
declare const createServiceCharge: (data: ICreateServiceCharge) => Promise<{
    data: {
        success: boolean;
    };
}>;
declare const updateServiceCharge: (data: IUpdateServiceCharge) => Promise<{
    data: {
        success: boolean;
    };
}>;
declare const updateActiveServiceCharge: (data: IUpdateActiveServiceCharge) => Promise<{
    data: {
        success: boolean;
    };
}>;
declare const listServiceCharge: (data: IListAdminServiceCharge) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
export { createServiceCharge, updateServiceCharge, updateActiveServiceCharge, listServiceCharge };
