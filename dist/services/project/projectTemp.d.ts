import { ICreateProject, IUpdateProject, IProjectList, IVerifyEmail, IProjectFromList, IApproveProjectFrom } from "../../types/projectTemp";
declare const createProject: (data: ICreateProject) => Promise<{
    data: {
        _id: any;
        name: any;
        nameToken: any;
        position: any;
        verifyOwnerProject: any;
        verifyCodeOwnerProject: any;
        whitePaper: any;
        onePager: any;
        tokenomics: any;
        addressToken: any;
        description: any;
        icon: any;
        onChain: any;
        onChainId: any;
        tags: any;
        contacts: any;
        supply: any;
        maxSupply: any;
        totalSupply: any;
        exchange: any;
        startDate: number;
        statusApprove: any;
        headerImg: any;
        thumbnail: any;
        statusProject: any;
        isFreeToPlay: any;
    };
}>;
declare const detailProject: (id: string, userId: string) => Promise<{
    data: {
        _id: any;
        name: any;
        nameToken: any;
        whitePaper: any;
        onePager: any;
        tokenomics: any;
        addressToken: any;
        description: any;
        icon: any;
        onChain: any;
        supply: any;
        maxSupply: any;
        totalSupply: any;
        exchange: any;
        tags: any;
        contacts: any;
        startDate: number;
        statusApprove: any;
        position: any;
        verifyOwnerProject: any;
        verifyCodeOwnerProject: any;
        headerImg: any;
        thumbnail: any;
        statusProject: any;
        isFreeToPlay: any;
        project: any;
        onChainId: any;
        chainImage: any;
        chain: {
            networkName: any;
            rpcUrl: any;
            currencySymbol: any;
            blockExplorerUrl: any;
            chain: any;
            chainId: any;
            chainName: any;
        };
        fromFeature: any;
        fromId: any;
    };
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
        onChainId: any;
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
    };
}>;
declare const listProject: (data: IProjectList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const sendEmailVerifyCodeTemp: (data: IVerifyEmail) => Promise<{
    data: {
        idVerify: any;
        sendEmail: boolean;
    };
}>;
declare const getListByIdCoinMarketCap: () => Promise<{
    data: {
        listProjectTemp: any;
    };
}>;
declare const listProjectFrom: (data: IProjectFromList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const approveProjectFrom: (data: IApproveProjectFrom) => Promise<{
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
export { createProject, detailProject, listProject, updateProject, sendEmailVerifyCodeTemp, getListByIdCoinMarketCap, listProjectFrom, approveProjectFrom };
