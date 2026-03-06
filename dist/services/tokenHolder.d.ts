import { IHolderList } from "../types/tokenHolder";
declare const listTokenHolder: (data: IHolderList) => Promise<{
    current: number;
    limit: number;
    data: any;
    has_more: any;
}>;
declare const listHolderWhales: (data: IHolderList) => Promise<{
    whales: any;
    investor: any;
    other: any;
}>;
export { listTokenHolder, listHolderWhales, };
