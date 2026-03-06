export declare const moveItem: (array: any, to: any, from: any) => any;
export declare const pagination: (results: any, limit: number, page: number) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
