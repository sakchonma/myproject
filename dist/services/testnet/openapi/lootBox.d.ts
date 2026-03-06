import { IListLootboxProject } from "../../../types/lootBox";
declare const listLootboxProject: (data: IListLootboxProject) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { listLootboxProject, };
