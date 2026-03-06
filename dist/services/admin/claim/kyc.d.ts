import { IClaimKYCList, IClaimKYCDetail, IUpdateClaimKYC } from "../../../types/claim";
declare const listClaimKYC: (data: IClaimKYCList) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailClaimKYC: (data: IClaimKYCDetail) => Promise<{
    data: any;
}>;
declare const updateClaimKYC: (data: IUpdateClaimKYC) => Promise<{
    data: {
        message: string;
    };
}>;
export { listClaimKYC, detailClaimKYC, updateClaimKYC };
