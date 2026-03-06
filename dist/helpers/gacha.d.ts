declare const updateItemSetIndex: (gachaId: any, inputIndex: any) => Promise<boolean>;
declare const getGachaFromRedis: () => Promise<any[]>;
declare const verifyCurrencyAndPrice: (currency: string, price: number) => Promise<{
    status: boolean;
    message: string;
}>;
declare const updateTokenInfo: (tokenId: any, addressCoin: any, status: any) => Promise<void>;
export { updateItemSetIndex, getGachaFromRedis, verifyCurrencyAndPrice, updateTokenInfo };
