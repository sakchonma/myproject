import { ICreateAgreement, IAcceptAgreement, IListAgreement, IDetailAgreementConsideration, IListCollateral, IDetailCollateral, IListCondition, IRejectAgreement } from "../../types/lending";
declare const createAgreement: (data: ICreateAgreement) => Promise<{
    data: {
        message: string;
    };
}>;
declare const acceptAgreement: (data: IAcceptAgreement) => Promise<{
    data: {
        message: string;
    };
}>;
declare const cancelAgreement: (data: IAcceptAgreement) => Promise<{
    data: {
        message: string;
    };
}>;
declare const listAgreement: (data: IListAgreement) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
declare const detailAgreementConsideration: (data: IDetailAgreementConsideration) => Promise<{
    data: any;
}>;
declare const listCollateral: (data: IListCollateral) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailCollateral: (data: IDetailCollateral) => Promise<{
    data: any[];
}>;
declare const listCondition: (data: IListCondition) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const rejectAgreement: (data: IRejectAgreement) => Promise<{
    data: {
        message: string;
    };
}>;
export { createAgreement, acceptAgreement, cancelAgreement, listAgreement, detailAgreementConsideration, listCollateral, detailCollateral, listCondition, rejectAgreement };
