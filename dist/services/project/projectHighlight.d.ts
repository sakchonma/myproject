import { IHighlightList } from "../../types/project";
declare const listHighlight: (data: IHighlightList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { listHighlight };
