export declare const setHeatmapAnalysis: (data?: any) => Promise<any[]>;
export declare const setMentionedDayAnalysis: (data?: any) => Promise<any[]>;
export declare const setListActiveAnalysis: (data?: any) => Promise<any[]>;
export declare const setAvgScore: (data?: any) => Promise<any[]>;
export declare const queryRanking: (data: any) => ({
    $match: {
        reportDate: {
            $eq: Date;
        };
    };
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $lookup: {
        from: string;
        localField: string;
        foreignField: string;
        as: string;
    };
    $match?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $unwind: string;
    $match?: undefined;
    $lookup?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $project: {
        _id: number;
        project: {
            name: number;
            nameToken: number;
            icon: number;
        };
        product: number;
        marketing: number;
        official: number;
        vote: number;
        totalPoint: number;
        reportDate: {
            $toLong: string;
        };
        updatedAt: {
            $toLong: string;
        };
        createdAt: {
            $toLong: string;
        };
    };
    $match?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
    $sort?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $sort: any;
    $match?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $skip?: undefined;
    $limit?: undefined;
} | {
    $skip: any;
    $match?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $limit?: undefined;
} | {
    $limit: any;
    $match?: undefined;
    $lookup?: undefined;
    $unwind?: undefined;
    $project?: undefined;
    $sort?: undefined;
    $skip?: undefined;
})[];
export declare const queryRankingCountAndMax: (data: any) => ({
    $match: {
        reportDate: {
            $eq: Date;
        };
    };
    $group?: undefined;
} | {
    $group: {
        _id: any;
        count: {
            $sum: number;
        };
        max: {
            $max: string;
        };
    };
    $match?: undefined;
})[];
