import { IListOwnerMarketplaceCollection, IDetailMarketplaceCollection, IUpdateMarketplaceCollection, IListItemCollection } from "../../types/marketplaceCollection";
declare const listOwnerMarketplaceCollection: (data: IListOwnerMarketplaceCollection) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const detailMarketplaceCollection: (data: IDetailMarketplaceCollection) => Promise<{
    data: any;
}>;
declare const updateMarketplaceCollection: (data: IUpdateMarketplaceCollection) => Promise<{
    data: {
        message: string;
    };
}>;
declare const listItemCollection: (data: IListItemCollection) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listMarketplaceCollection: () => Promise<{
    data: any[];
}>;
export { listOwnerMarketplaceCollection, detailMarketplaceCollection, updateMarketplaceCollection, listItemCollection, listMarketplaceCollection };
