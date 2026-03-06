declare const balanceOf: (tokenAddress: string, address: string) => Promise<unknown>;
declare const balanceOfMuliChain: (tokenAddress: string, address: string, chain: string, feature: string) => Promise<unknown>;
declare const allowance: (tokenAddress: string, address: string) => Promise<unknown>;
declare const allowanceMultiChain: (tokenAddress: string, address: string, chain: string, feature: string) => Promise<unknown>;
export { balanceOf, balanceOfMuliChain, allowance, allowanceMultiChain };
