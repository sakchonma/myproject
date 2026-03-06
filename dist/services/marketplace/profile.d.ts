import { IDetailMarketPlaceProfile, IUpdateMarketPlaceProfile } from "../../types/marketplaceProfile";
declare const detailMarketPlaceProfile: (data: IDetailMarketPlaceProfile) => Promise<{
    data: {
        _id: any;
        name: any;
        image: any;
        imagebanner: any;
        item: any;
        chain: unknown[];
        category: unknown[];
        description: any;
        floor: number;
        volume: any;
        listed: string;
        address: any;
    };
}>;
declare const updateMarketPlaceProfile: (data: IUpdateMarketPlaceProfile) => Promise<{
    data: any;
}>;
export { detailMarketPlaceProfile, updateMarketPlaceProfile };
