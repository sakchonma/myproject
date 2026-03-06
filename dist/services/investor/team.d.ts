import { IListTeamInvestor } from "../../types/investor";
declare const listTeamInvestor: (data: IListTeamInvestor) => Promise<{
    data: any[];
}>;
export { listTeamInvestor };
