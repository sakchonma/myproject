import Web3 from 'web3';
export declare const multiChain: (chain: string, feature: string) => Promise<{
    contractFactoryService: any;
    factoryAddress: any;
    balanceVaultAddress: any;
    rpcUrlGet: any;
    web3: Web3;
}>;
export declare const getWeb3Provider: (chain: string) => Promise<Web3>;
