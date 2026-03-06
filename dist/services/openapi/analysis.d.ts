declare const listTransactionToken: (data: any) => Promise<{
    data: any[];
}>;
declare const ownerMarketingAnalysis: (data: any) => Promise<{
    data: {
        totalFollower: any;
        totalFollowing: any;
        totalTweet: any;
        totalListed: any;
        totalRecentRelated: any;
        avgTotalFollower: any;
        avgTotalFollowing: any;
        avgTotalTweet: any;
        avgTotalListed: any;
        avgTotalRecentRelated: any;
        followerPoint: any;
        followingPoint: any;
        tweetPoint: any;
        listedPoint: any;
        recentRelatedPoint: any;
        maxPoint: number;
    };
}>;
declare const ownerHeatmapAnalysis: (data: any) => Promise<{
    data: any[];
}>;
declare const ownerScoreSystem: (data: any) => Promise<{
    data: any;
}>;
declare const ownerOfficialAnalysis: (data: any) => Promise<{
    data: {
        totalResult: any;
        avgTotalResult: any;
        point: any;
        maxPoint: number;
    };
}>;
declare const ownerListHolderAnalysis: (data: any) => Promise<{
    whales: any;
    investor: any;
    other: any;
}>;
declare const ownerProductAnalysis: (data: any) => Promise<{
    data: {
        performance: number;
        accessibility: number;
        bestpractices: number;
        seo: number;
        pwa: number;
        avgPerformance: number;
        avgAccessibility: number;
        avgBestpractices: number;
        avgSeo: number;
        avgPwa: number;
        performancePoint: any;
        accessibilityPoint: any;
        bestpracticesPoint: any;
        seoPoint: any;
        pwaPoint: any;
        maxPoint: number;
    };
}>;
declare const ownerProductPerformanceAnalysis: (data: any) => Promise<{
    data: {
        performance: {
            score: number;
            label: string;
            title: any;
            description: any;
        };
        finalScreenshot: any;
        performanceAudit: {
            firstContentFulPaint: any;
            timeToActive: any;
            speedIndex: any;
            totalBlockingTime: any;
            largestContentFulPaint: any;
            cumulativeLayoutShift: any;
        };
        thumbnailAudit: any;
        opportunities: any[];
        diagnosis: any[];
        passed: any[];
    };
}>;
declare const ownerProductAccessAnalysis: (data: any) => Promise<{
    data: {
        accessibility: {
            score: number;
            label: string;
            title: any;
            description: any;
            manualDescription: any;
        };
        passed: any[];
        notApplicable: any[];
        failed: any[];
        manual: any[];
    };
}>;
declare const ownerProductBestPracticesAnalysis: (data: any) => Promise<{
    data: {
        bestpractices: {
            score: number;
            label: string;
            title: any;
            description: any;
            manualDescription: any;
        };
        passed: any[];
        notApplicable: any[];
        failed: any[];
        manual: any[];
    };
}>;
declare const ownerProductSeoAnalysis: (data: any) => Promise<{
    data: {
        seoScore: {
            score: number;
            label: string;
            title: any;
            description: any;
            manualDescription: any;
        };
        passed: any[];
        notApplicable: any[];
        failed: any[];
        manual: any[];
    };
}>;
declare const ownerProductHeaderAnalysis: (data: any) => Promise<{
    data: {
        performance: {
            score: number;
            label: string;
            title: any;
        };
        accessibility: {
            score: number;
            label: string;
            title: any;
        };
        bestpractices: {
            score: number;
            label: string;
            title: any;
            description: any;
        };
        seo: {
            score: number;
            label: string;
            title: any;
            description: any;
        };
        maxPercent: number;
    };
}>;
declare const ownerVotingAnalysis: (data: any) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const ownerProjectRankingAnalysis: (data: any) => Promise<{
    maxPoint: number;
    count: any;
    maxPointInRank: any;
    current: number;
    limit: number;
    data: any[];
}>;
export { listTransactionToken, ownerMarketingAnalysis, ownerHeatmapAnalysis, ownerScoreSystem, ownerOfficialAnalysis, ownerListHolderAnalysis, ownerProductAnalysis, ownerProductPerformanceAnalysis, ownerProductAccessAnalysis, ownerProductBestPracticesAnalysis, ownerProductSeoAnalysis, ownerProductHeaderAnalysis, ownerVotingAnalysis, ownerProjectRankingAnalysis };
