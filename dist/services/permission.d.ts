import { ICreatePermission, IDeletePermission, IDetailPermission, IListPermissionOwner, IListPermissionRepresentative, IUpdatePermission, IUpdatePermissionStatus, IDeleteMyPermission, IListReport } from "../types/permission";
import mongoose from "mongoose";
declare const createPermission: (data: ICreatePermission) => Promise<{
    data: any[];
}>;
declare const deletePermission: (data: IDeletePermission) => Promise<{
    data: {
        representative: string | mongoose.Types.ObjectId | mongoose.Schema.Types.ObjectId;
        delete: boolean;
    };
}>;
declare const listPermissionForOwner: (data: IListPermissionOwner) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listPermissionForRepresentative: (data: IListPermissionRepresentative) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailPermission: (data: IDetailPermission) => Promise<{
    data: any;
}>;
declare const updateStatusPermission: (data: IUpdatePermissionStatus) => Promise<{
    data: string;
}>;
declare const updatePermission: (data: IUpdatePermission) => Promise<{
    data: any[];
}>;
declare const getAllFeaturePermission: () => Promise<{
    data: any;
}>;
declare const deleteMyPermission: (data: IDeleteMyPermission) => Promise<{
    data: {
        owner: string;
        delete: boolean;
    };
}>;
declare const listPermissionForRepresentativeAccepted: (data: IListPermissionRepresentative) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const getPermissionFeature: () => Promise<{
    data: any;
}>;
declare const getListReport: (data: IListReport) => Promise<{
    data: {
        VOTE_ADDRESS: string;
        VAULT_ADDRESS: string;
        PACKAGE_ADDRESS: string;
        BETTING_ADDRESS: string;
        BETTING_TOURNAMENT_ADDRESS: string;
        BETTING_TOURNAMENT_V3_ADDRESS: string;
        TOURNAMENT_ADDRESS: string;
        TOURNAMENT_V2_ADDRESS: string;
        STAKING_LEVEL_ADDRESS: string;
        ADDRESS_UPO_PAY: string;
        ICO_PAYMENT_ADDRESS: string;
        ICO_FACTORY_ADDRESS: string;
        ICO_FACTORY_BINANCE_ADDRESS: string;
        TOPIC_ADDRESS: string;
        GACHAPON_ADDRESS: string;
        BLOGING_ADDRESS: string;
        STAKING_FACTORY_ADDRESS: string;
        STAKING_FACTORY_BINANCE_ADDRESS: string;
        STAKING_PAYMENT_ADDRESS: string;
        MARKETPLACE_ADDRESS: string;
        BALANCE_VALUT_ADDRESS: string;
        BALANCE_VALUT_BINANCE_ADDRESS: string;
        UPO_ADDRESS: string;
        VAULT_ADDRESS_V2: string;
        LOOTBOX_ADDRESS: string;
        LOOTBOX_KEY_ADDRESS: string;
        PINATA_TOKEN: string;
    };
}>;
export { createPermission, deletePermission, listPermissionForOwner, listPermissionForRepresentative, detailPermission, updateStatusPermission, updatePermission, getAllFeaturePermission, deleteMyPermission, listPermissionForRepresentativeAccepted, getPermissionFeature, getListReport };
