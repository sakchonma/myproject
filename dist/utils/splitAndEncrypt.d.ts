declare const genAccount: () => Promise<import("web3-core").Account>;
declare const genSeparateHash: (key1: any, key2: any, password: any) => Promise<{
    hash1: any;
    hash2: any;
}>;
declare const separateHexKey: (hexKey: any) => Promise<{
    key11: any;
    key12: any;
}>;
declare const decryptHash: (encrypted11: any, password: any) => Promise<any>;
export { genAccount, genSeparateHash, separateHexKey, decryptHash };
