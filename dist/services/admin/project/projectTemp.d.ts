import { IProjectList, IApprove, IUpdateProject, IFetchFromCoinMarketCap, IFetchFromUAT } from "../../../types/projectTemp";
declare const detailProject: (id: string) => Promise<{
    data: {
        _id: any;
        profile: any;
        project: {
            _id: any;
            onChain: any;
            tags: any;
            startDate: any;
            name: any;
            nameToken: any;
            addressToken: any;
            description: any;
            icon: any;
            contacts: any;
        };
        name: any;
        nameToken: any;
        whitePaper: any;
        onePager: any;
        tokenomics: any;
        addressToken: any;
        description: any;
        icon: any;
        onChain: any;
        tags: any;
        contacts: any;
        startDate: number;
        statusApprove: any;
        supply: any;
        maxSupply: any;
        totalSupply: any;
        exchange: any;
        position: any;
        verifyOwnerProject: any;
        verifyCodeOwnerProject: any;
        headerImg: any;
        thumbnail: any;
        isHighlight: boolean;
        statusProject: any;
        isFreeToPlay: any;
        onChainId: any;
        imageChain: any;
    };
}>;
declare const listProject: (data: IProjectList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const approveProject: (data: IApprove) => Promise<{
    data: {
        _id: any;
        project: any;
        profile: any;
        name: any;
        nameToken: any;
        whitePaper: any;
        onePager: any;
        tokenomics: any;
        addressToken: any;
        description: any;
        supply: any;
        maxSupply: any;
        totalSupply: any;
        exchange: any;
        icon: any;
        onChain: any;
        tags: any;
        contacts: any;
        startDate: number;
        statusApprove: string;
        isFreeToPlay: any;
        statusProject: any;
        onChainId: any;
        imageChain: any;
    };
}>;
declare const listUnverifyExchange: () => Promise<{
    data: any[];
}>;
declare const updateProject: (data: IUpdateProject) => Promise<{
    data: {
        _id: any;
        name: any;
        nameToken: any;
        position: any;
        verifyOwnerProject: any;
        verifyCodeOwnerProject: any;
        addressToken: any;
        description: any;
        icon: any;
        onChain: any;
        tags: any;
        contacts: any;
        supply: any;
        maxSupply: any;
        totalSupply: any;
        exchange: any;
        whitePaper: any;
        onePager: any;
        tokenomics: any;
        startDate: number;
        statusApprove: any;
        headerImg: any;
        thumbnail: any;
        statusProject: any;
        isFreeToPlay: any;
        onChainId: any;
        imageChain: any;
    };
}>;
declare const fetchFromCoinMarketCap: (data: IFetchFromCoinMarketCap) => Promise<{
    data: {
        success: boolean;
    };
}>;
declare const fetchDataFromUAT: (data: IFetchFromUAT) => Promise<{
    data: {
        success: boolean;
    };
}>;
export { listProject, detailProject, approveProject, listUnverifyExchange, updateProject, fetchFromCoinMarketCap, fetchDataFromUAT };
