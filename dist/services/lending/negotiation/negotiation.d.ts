import { ICreateNegotiation, IAcceptOfferNegotiation, IRejectOfferNegotiation, IListNegotiation } from "../../../types/lending";
declare const createNegotiation: (data: ICreateNegotiation) => Promise<{
    data: {
        message: string;
    };
}>;
declare const acceptOfferNegotiation: (data: IAcceptOfferNegotiation) => Promise<{
    data: {
        message: string;
    };
}>;
declare const rejectOfferNegotiation: (data: IRejectOfferNegotiation) => Promise<{
    data: {
        message: string;
    };
}>;
declare const listNegotiation: (data: IListNegotiation) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any;
}>;
export { createNegotiation, acceptOfferNegotiation, rejectOfferNegotiation, listNegotiation };
