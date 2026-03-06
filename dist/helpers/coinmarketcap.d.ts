export declare const getCoinPlaytoEarn: (start?: number, limit?: number) => Promise<any[]>;
export declare const getCoinByCategoryId: (start?: number, limit?: number, id?: any) => Promise<any[]>;
export declare const getCoinDetail: (id: any, coins: any) => Promise<any>;
export declare const getDiscord: (chatUrl: any) => any;
export declare const getTelegram: (chatUrl: any) => any;
export declare const fetchProjectPlayToEarn: (userId: any) => Promise<{
    data: {
        success: boolean;
    };
}>;
export declare const fetchProjectByCategoryId: (userId: any, categoryId: any) => Promise<{
    data: {
        success: boolean;
    };
}>;
export declare const getProjectFromUAT: () => Promise<any>;
