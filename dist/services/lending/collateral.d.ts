import { IDetailCollateral, IListCollaterals } from "../../types/lending";
import { IListCollateralNegotiation } from "../../types/lending";
declare const detailCollateral: (data: IDetailCollateral) => Promise<{
    data: any;
}>;
declare const listNegotiation: (data: IListCollateralNegotiation) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
declare const listCollateral: (data: IListCollaterals) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
export { detailCollateral, listNegotiation, listCollateral };
