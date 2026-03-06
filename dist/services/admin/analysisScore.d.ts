import { ICreateSystemScore, IDetailSystemScore } from "../../types/analysisScore";
declare const createSystemScore: (data: ICreateSystemScore) => Promise<{
    data: any;
}>;
declare const updateSystemScore: (data: ICreateSystemScore) => Promise<{
    data: any;
}>;
declare const detailSystemScore: (data: IDetailSystemScore) => Promise<{
    data: any;
}>;
export { createSystemScore, updateSystemScore, detailSystemScore };
