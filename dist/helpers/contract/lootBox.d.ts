declare const createBox: (items: Array<any>) => Promise<unknown>;
declare const getBalanceByAddress: (address: string) => Promise<unknown>;
declare const mintBoxKey: (_boxId: string, _to: string, _amount: number) => Promise<unknown>;
declare const canMintBoxKey: (data: any) => Promise<boolean>;
declare const canCreateBox: (address: any, items: any) => Promise<boolean>;
declare const canCreateBoxForBoxOwner: (items: any, address: any, uri: any) => Promise<boolean>;
declare const createBoxForBoxOwner: (items: Array<any>, address: string, uri: string) => Promise<unknown>;
export { createBox, getBalanceByAddress, mintBoxKey, canMintBoxKey, canCreateBox, canCreateBoxForBoxOwner, createBoxForBoxOwner };
