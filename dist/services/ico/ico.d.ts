import { IDetailIco, IDetailMyIco, IListIco, IListMyIco, ISaveIcoTransaction, IListEndPaidIco, IRefundIco } from "../../types/ico";
import mongoose from "mongoose";
declare const detailIco: (data: IDetailIco) => Promise<{
    data: {
        ico: any;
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
        view: any;
        tags: any;
        saleEnd: number;
        descriptionMutiple: any;
        contacts: any;
        icoTempId: any;
        rate: any;
        limitBuyingPerUser: any;
        saleStart: number;
        icoAddress: any;
        isSubscript: any;
        roundPaid: any[];
        addressTokenStableCoin: any;
        stableCoin: any;
        symbolStableCoin: any;
        imageStableCoin: any;
        isSwapToken: any;
        isPublish: any;
        chainId: any;
        onChainId: any;
        onChain: any;
        imageChain: any;
        chain: any;
    };
}>;
declare const listIco: (data: IListIco) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const saveIcoTransaction: (data: ISaveIcoTransaction) => Promise<{
    data: {
        active: any;
        isRefund: any;
        createdAt: any;
        updatedAt: any;
        _id: any;
        ico: any;
        profile: any;
        amount: any;
        amountUSD: any;
        __v: any;
        chain: any;
    };
}>;
declare const myListIco: (data: IListMyIco) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const myDetailIco: (data: IDetailMyIco) => Promise<{
    data: any;
}>;
declare const listEndPaidIco: (data: IListEndPaidIco) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const getSumEndPaidIco: () => Promise<{
    data: any;
}>;
declare const refundIco: (data: IRefundIco) => Promise<{
    data: {
        ico: string | mongoose.Types.ObjectId | mongoose.Schema.Types.ObjectId;
        success: boolean;
        chain: any;
    };
}>;
export { detailIco, listIco, saveIcoTransaction, myListIco, myDetailIco, listEndPaidIco, getSumEndPaidIco, refundIco };
