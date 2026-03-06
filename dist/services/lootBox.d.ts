import { ICreateUPOLootBox } from "../types/lootBox";
declare const createLootBox: (data: ICreateUPOLootBox) => Promise<{
    data: {
        message: string;
    };
}>;
export { createLootBox };
