import { IListMarketPlace, IDetailMarketPlaceSell, ICreateMarketPlaceBuy, ICreateCounterMarketPlaceOffer, ICreateMarketPlaceOffer, IAcceptMarketPlaceOffer, IUpdateMarketPlaceOffer, IDetailMarketPlaceOfferList } from "../../../types/marketplaceBuyer";
declare const listMarketPlace: (data: IListMarketPlace) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailMarketPlaceSell: (data: IDetailMarketPlaceSell) => Promise<{
    isOwner: boolean;
    isBundle: boolean;
    isOffer: boolean;
    data: any;
}>;
declare const createMarketPlaceBuy: (data: ICreateMarketPlaceBuy) => Promise<{
    data: any;
}>;
declare const createCounterMarketPlaceOffer: (data: ICreateCounterMarketPlaceOffer) => Promise<any>;
declare const createMarketPlaceOffer: (data: ICreateMarketPlaceOffer) => Promise<any>;
declare const acceptMarketPlaceOffer: (data: IAcceptMarketPlaceOffer) => Promise<{
    data: any;
}>;
declare const updateMarketPlaceOffer: (data: IUpdateMarketPlaceOffer) => Promise<{
    data: any;
}>;
declare const listRandomMarketPlace: (data: IListMarketPlace) => Promise<{
    limit: number;
    data: any[];
}>;
declare const detailMarketPlaceOfferList: (data: IDetailMarketPlaceOfferList) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
export { listMarketPlace, detailMarketPlaceSell, createMarketPlaceBuy, createCounterMarketPlaceOffer, createMarketPlaceOffer, acceptMarketPlaceOffer, updateMarketPlaceOffer, listRandomMarketPlace, detailMarketPlaceOfferList };
