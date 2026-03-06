import { ICreateMarketPlaceItem, ICreateMarketPlaceBundle, IUpdateMarketPlaceItem, IUpdateMarketPlaceBundle, IListMarketPlaceItem, IDeleteMarketMarketBundle, IDeleteMarketMarketItem, IListMarketPlaceBundle, IListMarketPlaceSellActive, IListMarketPlaceSellInActive, IDetailSell, IListMarketPlaceItemForBundle } from "../../../types/seller";
declare const createMarketPlaceItem: (data: ICreateMarketPlaceItem) => Promise<{
    data: any;
}>;
declare const createMarketPlaceBundle: (data: ICreateMarketPlaceBundle) => Promise<{
    data: any;
}>;
declare const updateMarketPlaceItem: (data: IUpdateMarketPlaceItem) => Promise<{
    data: {
        message: string;
    };
}>;
declare const updateMarketPlaceBundle: (data: IUpdateMarketPlaceBundle) => Promise<{
    data: any;
}>;
declare const listMarketPlaceItem: (data: IListMarketPlaceItem) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const deleteMarketPlaceBundle: (data: IDeleteMarketMarketBundle) => Promise<{
    data: {
        message: string;
    };
}>;
declare const deleteMarketPlaceItem: (data: IDeleteMarketMarketItem) => Promise<{
    data: {
        message: string;
    };
}>;
declare const listMarketPlaceBundle: (data: IListMarketPlaceBundle) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceSellActive: (data: IListMarketPlaceSellActive) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketPlaceSellInActive: (data: IListMarketPlaceSellInActive) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailSellMarketPlace: (data: IDetailSell) => Promise<{
    isBundle: boolean;
    isOwner: any;
    data: any;
}>;
declare const listMarketPlaceItemForBundle: (data: IListMarketPlaceItemForBundle) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
export { createMarketPlaceItem, createMarketPlaceBundle, updateMarketPlaceItem, updateMarketPlaceBundle, listMarketPlaceItem, deleteMarketPlaceBundle, deleteMarketPlaceItem, listMarketPlaceBundle, listMarketPlaceSellActive, listMarketPlaceSellInActive, detailSellMarketPlace, listMarketPlaceItemForBundle, };
