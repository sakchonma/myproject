import { IProjectBannerAdminCreate, IProjectBannerSwapAdmin, IProjectBannerList, IProjectBannerDelete, IProjectBannerUpdate, IProjectBannerUpdateStatus, IBannerApprove } from '../../types/banner';
declare const projectBannerCreateServices: (data: IProjectBannerAdminCreate) => Promise<{
    data: any;
}>;
declare const projectBannerSwapServices: (data: IProjectBannerSwapAdmin) => Promise<{
    data: any;
}>;
declare const projectListBannerAdminServices: (data: IProjectBannerList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const projectDeleteBannerAdminServices: (data: IProjectBannerDelete) => Promise<{
    data: boolean;
}>;
declare const projectBannerUpdate: (data: IProjectBannerUpdate) => Promise<{
    data: {
        _id: any;
        title: any;
        linkUrl: any;
        size: any;
        index: any;
        imageUrl: any;
        type: any;
        updatedAt: number;
    };
}>;
declare const projectBannerUpdateStatus: (data: IProjectBannerUpdateStatus) => Promise<{
    data: any;
}>;
declare const approveBanner: (data: IBannerApprove) => Promise<{
    data: any[];
}>;
declare const projectAdminSwapListBannerServices: (bannerType: any) => Promise<{
    data: any;
}>;
export { projectBannerCreateServices, projectBannerSwapServices, projectListBannerAdminServices, projectDeleteBannerAdminServices, projectBannerUpdate, projectBannerUpdateStatus, approveBanner, projectAdminSwapListBannerServices, };
