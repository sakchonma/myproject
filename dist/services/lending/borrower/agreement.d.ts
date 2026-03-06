import { IListAgreementInprogress, IDetailAgreementInprogress } from "../../../types/lending";
declare const listAgreementInprogress: (data: IListAgreementInprogress) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
declare const detailAgreementInprogress: (data: IDetailAgreementInprogress) => Promise<{
    data: any;
}>;
export { listAgreementInprogress, detailAgreementInprogress };
