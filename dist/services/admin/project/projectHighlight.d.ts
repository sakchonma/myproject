import { IHighlight, IHighlightSwap, IHighlightList } from "../../../types/project";
declare const addHighlight: (data: IHighlight) => Promise<{
    data: any;
}>;
declare const removeHighlight: (data: IHighlight) => Promise<{
    data: any;
}>;
declare const swapHighlight: (data: Array<IHighlightSwap>) => Promise<{
    data: any;
}>;
declare const listHighlight: (data: IHighlightList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
export { addHighlight, removeHighlight, swapHighlight, listHighlight };
