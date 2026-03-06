import { ITransactionList } from "../types/transactionToken";
declare const listTransactionToken: (data: ITransactionList) => Promise<{
    data: any[];
}>;
export { listTransactionToken, };
