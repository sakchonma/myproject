import { IUpdateCreationFees, IUpdateItemFees, IUpdatePriceFeesPercentage, ICreatePriceFeesPercentage, IListGachaponFees, IUpdateActivePriceFeesPercentage } from "../../types/gacha";
declare const updateCreationFees: (data: IUpdateCreationFees) => Promise<{
    data: {
        success: boolean;
    };
}>;
declare const updateItemFees: (data: IUpdateItemFees) => Promise<{
    data: {
        success: boolean;
    };
}>;
declare const withdrawFee: () => Promise<{
    data: {
        success: boolean;
    };
}>;
declare const getGachaponFees: () => Promise<{
    data: {
        fee: any;
    };
}>;
declare const createPriceFeesPercentage: (data: ICreatePriceFeesPercentage) => Promise<{
    data: {
        success: boolean;
    };
}>;
declare const updatePriceFeesPercentage: (data: IUpdatePriceFeesPercentage) => Promise<{
    data: {
        success: boolean;
    };
}>;
declare const listGachaponFees: (data: IListGachaponFees) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
declare const updateActivePriceFeesPercentage: (data: IUpdateActivePriceFeesPercentage) => Promise<{
    data: {
        success: boolean;
    };
}>;
export { updateCreationFees, updateItemFees, updatePriceFeesPercentage, withdrawFee, getGachaponFees, createPriceFeesPercentage, listGachaponFees, updateActivePriceFeesPercentage };
