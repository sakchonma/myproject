import { IExchangeCreate, IExchangeUpdate, IExchange, IExchangeGraph, IActive, IGetGraphProjectAPI } from "../types/exchange";
declare const testSymbol: (data: IExchange) => Promise<{
    data: {
        exchange: boolean;
        symbol: any;
    };
}>;
declare const getGraph: (data: IExchangeGraph) => Promise<{
    data: any;
}>;
declare const getGraphProduct: (data: IGetGraphProjectAPI) => Promise<{
    data: any;
}>;
declare const addUrlExchange: (data: IExchangeCreate) => Promise<{
    data: {
        name: any;
    };
}>;
declare const updateUrlExchange: (data: IExchangeUpdate) => Promise<{
    data: {
        name: any;
    };
}>;
declare const listSymbol: (data: IActive) => Promise<{
    data: any;
}>;
declare const testSavePrice: () => Promise<false | {
    message: string;
}>;
export { getGraphProduct, getGraph, testSymbol, addUrlExchange, updateUrlExchange, listSymbol, testSavePrice };
