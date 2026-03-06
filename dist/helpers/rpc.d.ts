declare const getRpcFaster: (chain: string) => Promise<{
    networkName: any;
    rpcUrl: any;
    currencySymbol: any;
    blockExplorerUrl: any;
    chain: any;
    chainId: any;
    chainName: any;
}>;
declare const findChainIdByName: (onChain: string) => Promise<any>;
export { getRpcFaster, findChainIdByName };
