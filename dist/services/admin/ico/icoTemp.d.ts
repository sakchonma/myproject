import { IApproveIco, IDetailIcoTemp, IListIcoAdmin, IActiveIcoAdmin, IUpdateTime } from "../../../types/ico";
declare const approveIcoTemp: (data: IApproveIco) => Promise<{
    data: {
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
        fundraiseGoal: any;
        rate: any;
        limitBuyingPerUser: any;
        view: any;
        onChain: any;
        tags: any;
        saleEnd: number;
        saleStart: number;
        icoAddress: any;
        ico: any;
        isSubscript: any;
        roundPaid: any;
        descriptionMutiple: any;
        contacts: any;
        statusApprove: any;
        addressTokenStableCoin: any;
        symbolStableCoin: any;
        rejectMessage: any;
        stableCoin: any;
        onChainId: any;
    };
}>;
declare const activeIcoTemp: (data: IActiveIcoAdmin) => Promise<{
    data: {
        icoTempId: string | import("mongoose").Types.ObjectId | import("mongoose").Schema.Types.ObjectId;
        icoId: any;
        active: boolean;
    };
}>;
declare const detailIcoTemp: (data: IDetailIcoTemp) => Promise<{
    data: any;
}>;
declare const listIcoTemp: (data: IListIcoAdmin) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const updateTime: (data: IUpdateTime) => Promise<{
    data: any;
}>;
export { approveIcoTemp, activeIcoTemp, detailIcoTemp, listIcoTemp, updateTime };
