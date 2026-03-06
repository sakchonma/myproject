declare const totalBuyingLimitIco: (_icoAddress: string) => Promise<unknown>;
declare const getUsersIco: (_addressTokenIco: string, _address: string) => Promise<unknown>;
declare const getCalculateWithdrawAmount: (_addressTokenIco: string, _userAddress: string) => Promise<unknown>;
declare const totalStableCoinFromContract: (_icoAddress: string) => Promise<unknown>;
declare const increaseTime: (icoAddress: string, time: number) => Promise<unknown>;
export { totalBuyingLimitIco, getUsersIco, getCalculateWithdrawAmount, totalStableCoinFromContract, increaseTime };
