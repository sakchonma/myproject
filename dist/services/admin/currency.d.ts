import { ICreateCurrency, IListCurrency, IUpdateCurrency } from "../../types/currency";
declare const createCurrency: (data: ICreateCurrency) => Promise<{
    data: {
        message: string;
    };
}>;
declare const listCurrency: (data: IListCurrency) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const updateCurrency: (data: IUpdateCurrency) => Promise<{
    data: {
        message: string;
    };
}>;
declare const deleteCurrency: (id: any) => Promise<{
    data: {
        message: string;
    };
}>;
export { createCurrency, listCurrency, updateCurrency, deleteCurrency };
