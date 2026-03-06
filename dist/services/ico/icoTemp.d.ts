import { ICreateIcoTemp, IUpdateIcoTemp, IDetailIcoTemp, IListIcoOwner, IUpdateStatusApproveIcoTemp, IUpdateSwapToken, IUpdatePublishIco } from "../../types/ico";
import mongoose from "mongoose";
declare const createIcoTemp: (data: ICreateIcoTemp) => Promise<{
    data: mongoose.Document<any, any, any>;
}>;
declare const updateIcoTemp: (data: IUpdateIcoTemp) => Promise<{
    data: any;
}>;
declare const detailIcoTempOwner: (data: IDetailIcoTemp) => Promise<{
    data: {
        _id: any;
        position: any;
        verifyOwnerProject: any;
        verifyCodeOwnerProject: any;
        fundraiseGoal: any;
        limitBuyingPerUser: any;
        view: any;
        onChain: any;
        tags: any;
        saleEnd: number;
        saleStart: number;
        active: any;
        statusApprove: any;
        isSubscript: any;
        createdAt: number;
        updatedAt: number;
        profile: any;
        icon: any;
        headerImg: any;
        thumbnail: any;
        nameIco: any;
        nameTokenIco: any;
        addressTokenIco: any;
        symbol: any;
        whitePaper: any;
        onePager: any;
        tokenomics: any;
        onChainId: any;
        chainId: any;
        roundPaid: any[];
        descriptionMutiple: any;
        contacts: any;
        rate: any;
        ico: any;
        icoAddress: any;
        addressTokenStableCoin: any;
        stableCoin: any;
        symbolStableCoin: any;
        imageStableCoin: any;
        isSwapToken: any;
        isPublish: any;
        rejectMessage: any;
        chain: any;
    };
}>;
declare const listIcoTempOwner: (data: IListIcoOwner) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const updateStatusApproveIcoTemp: (data: IUpdateStatusApproveIcoTemp) => Promise<{
    data: {
        _id: any;
        statusApprove: any;
    };
}>;
declare const updateSwapToken: (data: IUpdateSwapToken) => Promise<{
    data: {
        _id: any;
        isSwapToken: any;
        chain: any;
    };
}>;
declare const updatePublishIco: (data: IUpdatePublishIco) => Promise<{
    data: {
        _id: any;
        icoAddress: any;
        chain: any;
    };
}>;
export { createIcoTemp, updateIcoTemp, detailIcoTempOwner, listIcoTempOwner, updateStatusApproveIcoTemp, updateSwapToken, updatePublishIco };
