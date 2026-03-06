import { IGetStableCoinByChain } from "../types/stableCoin";
declare const getStableCoinByChain: (data: IGetStableCoinByChain) => Promise<{
    data: any[];
}>;
export { getStableCoinByChain, };
