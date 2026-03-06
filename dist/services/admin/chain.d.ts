import { ICreateChain, IListChain, IActiveChain } from "../../types/chain";
declare const createChain: (data: ICreateChain) => Promise<{
    data: {
        id: any;
        name: string;
        chainId: number;
        image: string;
    };
}>;
declare const listChain: (data: IListChain) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const setActiveChain: (data: IActiveChain) => Promise<{
    data: {
        _id: any;
        name: any;
        active: any;
    };
}>;
export { createChain, listChain, setActiveChain };
