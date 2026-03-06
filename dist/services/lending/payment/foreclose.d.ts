import { IForeclose } from "../../../types/lending";
declare const foreclose: (data: IForeclose) => Promise<{
    data: {
        message: string;
    };
}>;
export { foreclose };
