import { IDetailAgreement, IListAgreement } from "../../../types/lending";
declare const detailAgreement: (data: IDetailAgreement) => Promise<{
    data: any;
}>;
declare const listAgreement: (data: IListAgreement) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
export { detailAgreement, listAgreement };
