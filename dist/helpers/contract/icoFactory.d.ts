declare const createICOContract: (_chain: string, _addressTokenStableCoin: string, _initialTokenAddress: string, _totalBuyingLimit: number, _rate: number, _startDate: number, _buyingLimit: number, _endDate: number, _paidPortions: Array<number>, _projectOwner: string, _feature: string) => Promise<unknown>;
declare const subscriptIco: (icoTempId: any) => Promise<unknown>;
declare const subscriptIcoBinance: (icoTempId: any) => Promise<unknown>;
export { createICOContract, subscriptIco, subscriptIcoBinance };
