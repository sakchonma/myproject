import { IPackageMyOwner, ISelectPackageContest } from "../types/package";
declare const getPackage: () => Promise<{
    count: any;
    data: any[];
}>;
declare const selectPackageContest: (data: ISelectPackageContest) => Promise<any>;
declare const packageMyOwner: (data: IPackageMyOwner) => Promise<{
    data: any[];
}>;
export { getPackage, selectPackageContest, packageMyOwner };
