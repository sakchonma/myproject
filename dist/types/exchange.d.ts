export interface IArrayExchange {
    exchange: Array<IExchange>;
}
export interface IExchange {
    symbol?: String;
    tradingPair?: String;
    name?: String;
}
export interface IUrlSymbol {
    url?: String;
    symbol?: String;
    tradingPair?: String;
}
export interface IExchangeCreate {
    name?: String;
}
export interface IExchangeUpdate {
    exchangeId: String;
    name?: String;
}
export interface IGetPriceProject {
    projectId?: String;
    name?: String;
}
export interface IActive {
    active?: Boolean;
}
export interface IExchangeGraph {
    symbol?: String;
    tradingPair?: String;
    name?: String;
    type?: String;
    startAt?: Number;
    endAt?: Number;
}
export interface IGetGraphProject {
    projectId?: String;
    name?: String;
    startAt?: Number;
    endAt?: Number;
}
export interface IGetGraphProjectAPI {
    projectId?: String;
    startAt?: Number;
    endAt?: Number;
}
export interface IArrayExchangeGraph {
    exchange: Array<IExchange>;
    startAt?: Number;
    endAt?: Number;
}
