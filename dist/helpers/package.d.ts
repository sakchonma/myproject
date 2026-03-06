declare const checkPackageCanBeDone: (projectId: string) => Promise<{
    isViewChart: boolean;
    isDownload: boolean;
    isOpenApi: boolean;
}>;
declare const checkPackagePermissions: (projectId: string) => Promise<{
    isViewChart: boolean;
    isDownload: boolean;
    isOpenApi: boolean;
}>;
declare const checkIsUsagePackage: (packageId: string) => Promise<boolean>;
declare const checkPackageCanView: (profile: any) => Promise<{
    isViewChart: boolean;
    isDownload: boolean;
    isOpenApi: boolean;
}>;
export { checkPackageCanBeDone, checkPackagePermissions, checkIsUsagePackage, checkPackageCanView };
