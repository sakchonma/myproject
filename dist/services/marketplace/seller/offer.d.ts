import { IListMarketPlaceOfferReceived, IListMarketPlaceOfferSend, IListMarketPlaceOfferCompleted, IDetailMarketPlaceOffer, ICreateCounterMarketPlaceOffer, IAcceptMarketPlaceOffer } from "../../../types/seller";
declare const listMarketPlaceOfferReceived: (data: IListMarketPlaceOfferReceived) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceOfferSend: (data: IListMarketPlaceOfferSend) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceOfferCompleted: (data: IListMarketPlaceOfferCompleted) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailMarketPlaceOffer: (data: IDetailMarketPlaceOffer) => Promise<{
    data: any;
}>;
declare const createCounterMarketPlaceOffer: (data: ICreateCounterMarketPlaceOffer) => Promise<any>;
declare const acceptMarketPlaceOffer: (data: IAcceptMarketPlaceOffer) => Promise<any>;
export { listMarketPlaceOfferReceived, listMarketPlaceOfferSend, listMarketPlaceOfferCompleted, detailMarketPlaceOffer, createCounterMarketPlaceOffer, acceptMarketPlaceOffer, };
