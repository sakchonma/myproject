import { IGetPriceProject, IExchange } from "../types/exchange";
declare const getPriceFromRadisBTC: () => Promise<any>;
declare const getPriceFromRadis: (data: IGetPriceProject) => Promise<any>;
declare const switchExchangeUrlTest: (data: IExchange) => Promise<{
    exchange: boolean;
    symbol: any;
}>;
declare const getPriceFromRadisByNameExchange: (data: IExchange) => Promise<any>;
declare const fetchProjectPrice: () => Promise<false | {
    message: string;
}>;
declare const fetchProjectPriceById: (projectId: string) => Promise<boolean>;
export { getPriceFromRadis, getPriceFromRadisBTC, switchExchangeUrlTest, getPriceFromRadisByNameExchange, fetchProjectPrice, fetchProjectPriceById };
