import { ICreateStaked, IUpdateStaked, IUpdateFromContract } from "../../types/stakedUPO";
declare const createStaked: (data: ICreateStaked) => Promise<{
    data: any;
}>;
declare const updateStaked: (data: IUpdateStaked) => Promise<{
    data: any;
}>;
declare const updateDepositFromContract: (data: IUpdateFromContract) => Promise<{
    data: string;
}>;
export { createStaked, updateStaked, updateDepositFromContract };
