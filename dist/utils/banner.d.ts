import { IProjectBannerCreate, IProjectBannerSwap, IProjectBannerUpdate, IProjectBannerList, IProjectBannerDelete, IProjectHighestBannerIndex } from "../types/banner";
import mongoose from "mongoose";
export declare const funcCheckProfilesByAddress: (data: IProjectBannerCreate) => Promise<any>;
export declare const funcCheckBannersIndexDuplicate: (data: IProjectBannerCreate) => Promise<any>;
export declare const funcCheckSwapBanner: (data: IProjectBannerSwap) => Promise<any>;
export declare const funcFindItemIndex: (id: any, type: any) => Promise<any>;
export declare const funcFindItemHeaderIndex: (id: any, type: any) => Promise<any>;
export declare const funcfooterCheckIndexDup: (formIndex: any, toIndex: any) => Promise<boolean>;
export declare const funcCheckHeaderIndexDup: (formIndex: any, toIndex: any) => Promise<boolean>;
export declare const funcFindItemHeader: (id: any) => Promise<any>;
export declare const funcDataFooter: () => Promise<any>;
export declare const funcDataHeader: (bannerId: any) => Promise<any>;
export declare const funcCheckDataFormFooter: (bannerId: any) => Promise<any>;
export declare const funcCheckDataHeaderByBannerId: (bannerId: any) => Promise<any>;
export declare const funcCheckBannerListFooter: () => Promise<any>;
export declare const funcFilterBannerListCount: (data: IProjectBannerList) => Promise<any>;
export declare const funcCheckBannerById: (data: IProjectBannerDelete) => Promise<boolean>;
export declare const funcGetBannerById: (data: IProjectBannerDelete) => Promise<any>;
export declare const funcCheckProjectBanner: (data: IProjectBannerUpdate) => Promise<any>;
export declare const funcCheckTypeAndStatus: (data: IProjectBannerUpdate) => Promise<any>;
export declare const funcGetHighestBannerIndex: (data: IProjectHighestBannerIndex) => Promise<any>;
export declare const checkApprove: (status: String) => Promise<boolean>;
export declare const setBanner: (data?: any) => Promise<any[]>;
export declare const setBannerAdminResponse: (data?: any) => Promise<any[]>;
export declare const listBannerFooterResp: (data?: any) => Promise<any[]>;
export declare const bannerHeadResp: (data?: any) => Promise<any[]>;
export declare const setBannerCount: (data?: any, count?: any) => Promise<any[]>;
export declare const packagePurchaseOwnerBuildJoin: (profile: string, active: boolean) => ({
    $match: {
        profile: mongoose.Types.ObjectId;
        active: boolean;
    };
    $lookup?: undefined;
    $unwind?: undefined;
    $group?: undefined;
} | {
    $lookup: {
        from: string;
        localField: string;
        foreignField: string;
        as: string;
    };
    $match?: undefined;
    $unwind?: undefined;
    $group?: undefined;
} | {
    $unwind: string;
    $match?: undefined;
    $lookup?: undefined;
    $group?: undefined;
} | {
    $group: {
        _id: string;
        limitBanner: {
            $sum: string;
        };
    };
    $match?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
})[];
