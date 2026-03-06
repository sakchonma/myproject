import { IProjectBannerCreateOwner, IProjectBannerOwnerUpdate, IBannerList, IDeleteBanner, IBannerListOwner } from '../types/banner';
declare const projectBannerHeader: () => Promise<{
    data: any[];
}>;
declare const projectListBannerFooterServices: () => Promise<{
    data: any[];
}>;
declare const createOwnerBanner: (data: IProjectBannerCreateOwner) => Promise<{
    data: any;
}>;
declare const updateOwnerBanner: (data: IProjectBannerOwnerUpdate) => Promise<{
    data: {
        _id: any;
        title: any;
        imageUrl: any;
        size: any;
        linkUrl: any;
        index: any;
        type: any;
        startAt: number;
        endAt: number;
        statusApprove: any;
    };
}>;
declare const listBanner: (data: IBannerList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listBannerByOwner: (data: IBannerListOwner) => Promise<{
    data: {
        limitBanner: any;
        usedBanneredAmount: number;
        currentBanner: number;
    };
}>;
declare const deleteBanner: (data: IDeleteBanner) => Promise<{
    data: any;
}>;
declare const getCountDateBannerList: () => Promise<{
    data: any[];
}>;
declare const bannerTournament: () => Promise<{
    data: any[];
}>;
export { projectBannerHeader, projectListBannerFooterServices, createOwnerBanner, updateOwnerBanner, listBanner, deleteBanner, getCountDateBannerList, listBannerByOwner, bannerTournament };
