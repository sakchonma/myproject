import { ICreateDonate, IGetDonateDetail } from "../../types/blogDonate";
declare const createDonate: (data: ICreateDonate) => Promise<{
    data: {
        amount: number;
        id: any;
        createdAt: number;
    };
}>;
declare const getDonateDetail: (data: IGetDonateDetail) => Promise<{
    data: any;
}>;
export { createDonate, getDonateDetail };
