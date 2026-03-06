import { IUpdateContractTournament } from "../../types/tournament";
declare const updateContractTournament: (data: IUpdateContractTournament) => Promise<{
    data: any;
}>;
declare const adminFeesWithdraw: () => Promise<{
    data: string;
}>;
export { updateContractTournament, adminFeesWithdraw };
