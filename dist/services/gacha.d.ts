import { ICreateGacha, IAddGachaItemSet, IRemoveGachaItemSet, IListGacha, ICreateGachaPurchase, IClaimGachaItemSet, IDetailGacha, IOwnerDetailGacha, IListBoughtGacha, IUpdateGacha, IListOwnerGacha, IActiveGacha, IEditTitleItemSet, IGachaPurchaseDetail, IDeleteGacha, IListItemSetByGachaId, IListItemSet } from "../types/gacha";
declare const createGacha: (data: ICreateGacha) => Promise<{
    data: any[];
}>;
declare const addGachaItemSet: (data: IAddGachaItemSet) => Promise<{
    data: any;
}>;
declare const removeGachaItemSet: (data: IRemoveGachaItemSet) => Promise<{
    data: any;
}>;
declare const listGacha: (data: IListGacha) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const createGachaPurchase: (data: ICreateGachaPurchase) => Promise<{
    data: any;
}>;
declare const claimGachaItemSet: (data: IClaimGachaItemSet) => Promise<{
    data: any;
}>;
declare const gachaDetail: (data: IDetailGacha) => Promise<any>;
declare const listBoughtGacha: (data: IListBoughtGacha) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const updateGacha: (data: IUpdateGacha) => Promise<{
    data: any;
}>;
declare const listOwnerGacha: (data: IListOwnerGacha) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
declare const editTitleItemSet: (data: IEditTitleItemSet) => Promise<{
    data: any;
}>;
declare const activeGacha: (data: IActiveGacha) => Promise<{
    data: any;
}>;
declare const gachaOwnerDetail: (data: IOwnerDetailGacha) => Promise<any>;
declare const gachaPurchaseDetail: (data: IGachaPurchaseDetail) => Promise<any>;
declare const randomGacha: () => Promise<{
    data: any;
}>;
declare const deleteGacha: (data: IDeleteGacha) => Promise<{
    data: {
        _id: any;
        isDelete: any;
    };
}>;
declare const listItemSetByGachaId: (data: IListItemSetByGachaId) => Promise<{
    data: any;
}>;
declare const listItemSet: (data: IListItemSet) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
export { createGacha, addGachaItemSet, removeGachaItemSet, listGacha, createGachaPurchase, claimGachaItemSet, gachaDetail, listBoughtGacha, updateGacha, listOwnerGacha, activeGacha, editTitleItemSet, gachaOwnerDetail, gachaPurchaseDetail, randomGacha, deleteGacha, listItemSetByGachaId, listItemSet };
