import { IPartnerTempList, IApprove, IPartnerSwap } from "../../../types/partner";
declare const listPartner: (data: IPartnerTempList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const approvePartner: (data: IApprove) => Promise<{
    data: any[];
}>;
declare const partnerSwap: (data: IPartnerSwap) => Promise<{
    data: any;
}>;
export { listPartner, approvePartner, partnerSwap };
