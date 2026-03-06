export interface ICreateGachaItems {
    address?: string;
    gasha?: string;
    contractGashaId?: number;
    items?: Array<any>;
    index?: number;
}
export interface ICreateGachaItem {
    itemAddress?: string;
    itemTokenId?: number;
    itemAmount?: number;
    nftType?: string;
    gasha?: string;
    contractGashaId?: string;
    address?: string;
    index?: number;
}
export interface ICreateGacha {
    address?: string;
    items?: Array<any>;
    gachaName?: string;
    description?: string;
    bannerImg?: string;
    thumbnail?: string;
    price?: number;
    currency: string;
    block?: number;
    status?: string;
    active?: boolean;
    txHash?: string;
}
export interface IUpdateGacha {
    gachaId?: string;
    address?: string;
    gachaName?: string;
    description?: string;
    bannerImg?: string;
    thumbnail?: string;
    price?: number;
    currency: string;
    block?: number;
    status?: string;
    active?: boolean;
    txHash?: string;
}
export interface IUpdateContactGachaId {
    address?: string;
    gachaId?: string;
    block?: number;
}
export interface IAddGachaItemSet {
    address?: string;
    gachaId?: string;
    txHashAdd?: string;
    items?: Array<any>;
}
export interface IRemoveGachaItemSet {
    address?: string;
    gachaId?: string;
    itemSetId?: string;
    txHashRemove?: string;
}
export interface IRemoveGacha {
    address?: string;
    contractGashaId?: string;
    gashaId?: string;
    index?: number;
}
export interface IListGacha {
    page?: number;
    limit?: number;
    sort?: string;
    gachaName?: string;
    sortAsc?: boolean;
}
export interface IQuery {
    active?: boolean;
    isDelete?: false;
    page?: number;
    sort?: string;
    gachaName?: any;
    items?: any;
    isScCreate?: string;
}
export interface ICreateGachaPurchase {
    address?: string;
    gachaId?: string;
    txHash?: string;
}
export interface IClaimGachaItemSet {
    address?: string;
    gachaId?: string;
    requestId?: string;
    txHash?: string;
}
export interface IDetailGacha {
    address?: string;
    gachaId?: string;
}
export interface IOwnerDetailGacha {
    address?: string;
    gachaId?: string;
}
export interface IListBoughtGacha {
    page?: number;
    limit?: number;
    sort?: string;
    userId?: string;
    sortAsc?: boolean;
}
export interface IUpdateGachaprice {
    address?: string;
    gachaId?: string;
    price?: number;
}
export interface IUpdateCreationFees {
    fee?: number;
}
export interface IUpdateItemFees {
    fee?: number;
}
export interface IUpdateGachaponFees {
    fee?: number;
    userId?: string;
}
export interface ICreatePriceFeesPercentage {
    fee: number;
    userId: string;
    minPrice: string;
    token: string;
}
export interface IUpdatePriceFeesPercentage extends ICreatePriceFeesPercentage {
    id: string;
}
export interface IUpdateActivePriceFeesPercentage {
    id: string;
    active: boolean;
    userId: string;
}
export interface IListOwnerGacha extends Partial<Pick<IListGacha, "sort" | "sortAsc" | "page" | "limit">> {
    address?: string;
}
export interface IActiveGacha {
    userId?: string;
    active?: boolean;
    gachaId?: string;
}
export interface IEditTitleItemSet {
    address?: string;
    itemSetId?: string;
    title?: string;
}
export interface IGachaPurchaseDetail {
    address?: string;
    purchaseId?: string;
}
export interface IDeleteGacha {
    address?: string;
    gachaId?: string;
}
export interface IDeleteGacha {
    address?: string;
    gachaId?: string;
}
export interface IListItemSetByGachaId {
    userId?: string;
    gachaId?: string;
}
export interface IListItemSet {
    userId?: string;
    gachaId?: string;
    itemSetId?: string;
    filterBy?: string;
    page?: number;
    limit?: number;
    sort?: string;
    sortAsc?: boolean;
}
export interface IListGachaponFees {
    token?: string;
    page?: number;
    limit?: number;
}
