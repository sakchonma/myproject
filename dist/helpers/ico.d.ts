declare const getTotalBuyingLimit: (icoId: string, profile: string, addressTokenIco: string) => Promise<any>;
declare const getMyIcoFromRedis: (icoId: string, profile: string, icoAddress: string, address: any) => Promise<any>;
declare const updateTeamAndAdvisorIndex: (icoTempId: any, inputIndex: any, updateTempId?: any) => Promise<boolean>;
declare const getTotalStableCoin: (icoId: string, profile: string, icoAddress: string) => Promise<any>;
declare const getIcoFromContractAndRedis: (icoId: string, icoAddress: string) => Promise<{
    stableCoinAmount: string;
}>;
declare const isEnoughBalance: (address: any, fee: any) => Promise<boolean>;
export { getTotalBuyingLimit, getMyIcoFromRedis, updateTeamAndAdvisorIndex, getTotalStableCoin, getIcoFromContractAndRedis, isEnoughBalance };
