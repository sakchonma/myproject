import { IListMarketplacePurchaseOrder, ICreateMarketplacePurchase, IListPopularMarketplacePurchaseItem, IListMarketplacePurchaseRecently, IListMyOrderMarketplacePurchaseItem, IListMarketplacePurchaseComplete, IDetailOwnerMarketplacePurchaseItem, IDetailCompleteMarketplacePurchase } from "../../types/marketplacePurchase";
declare const listMarketplacePurchaseOrder: (data: IListMarketplacePurchaseOrder) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const createMarketplacePurchase: (data: ICreateMarketplacePurchase) => Promise<{
    data: {
        message: string;
    };
}>;
declare const listPopularMarketplacePurchaseItem: (data: IListPopularMarketplacePurchaseItem) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketplacePurchaseRecently: (data: IListMarketplacePurchaseRecently) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMyOrderMarketplacePurchaseItem: (data: IListMyOrderMarketplacePurchaseItem) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketplacePurchaseComplete: (data: IListMarketplacePurchaseComplete) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailCompleteMarketplacePurchase: (data: IDetailCompleteMarketplacePurchase) => Promise<{
    data: any;
}>;
declare const detailOwnerMarketplacePurchaseItem: (data: IDetailOwnerMarketplacePurchaseItem) => Promise<{
    data: any;
}>;
export { listMarketplacePurchaseOrder, createMarketplacePurchase, listPopularMarketplacePurchaseItem, listMarketplacePurchaseRecently, listMyOrderMarketplacePurchaseItem, listMarketplacePurchaseComplete, detailCompleteMarketplacePurchase, detailOwnerMarketplacePurchaseItem, };
