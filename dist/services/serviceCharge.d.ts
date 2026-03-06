import { IListServiceCharge, IGetServiceCharge } from "../types/serviceCharge";
declare const listServiceCharge: (data: IListServiceCharge) => Promise<{
    data: any;
}>;
declare const getServiceCharge: (data: IGetServiceCharge) => Promise<{
    data: any;
}>;
export { listServiceCharge, getServiceCharge };
