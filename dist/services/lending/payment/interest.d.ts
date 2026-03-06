import { IPayInterest } from "../../../types/lending";
declare const payInterest: (data: IPayInterest) => Promise<{
    data: {
        message: string;
    };
}>;
export { payInterest };
