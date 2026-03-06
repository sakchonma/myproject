import { IExchangeGraph, IGetGraphProject } from "../types/exchange";
declare const getPriceFromRadisGraph: (data: IGetGraphProject) => Promise<any>;
declare const switchExchangeUrl: (data: IExchangeGraph) => Promise<any>;
export { getPriceFromRadisGraph, switchExchangeUrl, };
