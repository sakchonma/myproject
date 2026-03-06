import { IFullRepayment } from "../../../types/lending";
declare const fullRepayment: (data: IFullRepayment) => Promise<{
    data: {
        message: string;
    };
}>;
export { fullRepayment };
