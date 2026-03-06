declare const createOffer: (_itemList: string, _offerTokenAddress: string, _offerPrice: number) => Promise<unknown>;
declare const setTokenInfo: (tokenAddress: string, fee: number, isTokenSupported: boolean) => Promise<unknown>;
declare const setItemPerOfferCap: (item: number) => Promise<unknown>;
declare const getItemPerOfferCap: () => Promise<unknown>;
declare const adminFeesWithdraw: (tokenAddress: string) => Promise<unknown>;
declare const adminCancelOffer: (offerId: string) => Promise<unknown>;
declare const setTokenInfoContract: (tokenAddress: string, twoPrecisionFees: number, isTokenSupported: boolean, chain: string, address: string) => Promise<unknown>;
export { createOffer, setTokenInfo, setItemPerOfferCap, getItemPerOfferCap, adminFeesWithdraw, adminCancelOffer, setTokenInfoContract };
