import { ICreateCollateral, IUpdatePublishCollateral, IListCollateral, IUpdateCollateral, IDeleteCollateral, IDetailCollateral, IListActiveCollateral } from "../../../types/lending";
declare const createCollateral: (data: ICreateCollateral) => Promise<{
    data: {
        message: string;
    };
}>;
declare const updateCollateral: (data: IUpdateCollateral) => Promise<{
    data: {
        message: string;
    };
}>;
declare const deleteCollateral: (data: IDeleteCollateral) => Promise<{
    data: {
        message: string;
    };
}>;
declare const updatePublishCollateral: (data: IUpdatePublishCollateral) => Promise<{
    data: {
        message: string;
    };
}>;
declare const listCollateral: (data: IListCollateral) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailCollateral: (data: IDetailCollateral) => Promise<{
    data: any;
}>;
declare const listActiveCollateral: (data: IListActiveCollateral) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
export { createCollateral, updatePublishCollateral, listCollateral, updateCollateral, deleteCollateral, detailCollateral, listActiveCollateral };
