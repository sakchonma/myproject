import { IProjectRanking } from "../types/analysis";
import { IMarketing, IOwnerAnalysis, ITransactionOwnerList, IOwnerAvgScore } from "../types/analysis";
declare const marketingAnalysis: (data: IMarketing) => Promise<{
    data: {
        totalFollower: any;
        totalFollowing: any;
        totalTweet: any;
        totalListed: any;
    };
}>;
declare const ownerMarketingAnalysis: (data: IOwnerAnalysis) => Promise<{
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
declare const ownerHeatmapAnalysis: (data: IOwnerAnalysis) => Promise<{
    data: any[];
}>;
declare const ownerScoreSystem: (data: IOwnerAnalysis) => Promise<{
    data: any;
}>;
declare const officialAnalysis: (data: IMarketing) => Promise<{
    data: {
        totalResult: any;
    };
}>;
declare const ownerOfficialAnalysis: (data: IOwnerAnalysis) => Promise<{
    data: {
        totalResult: any;
        avgTotalResult: any;
        point: any;
        maxPoint: number;
    };
}>;
declare const ownerListTransactionTokenForDownload: (data: ITransactionOwnerList) => Promise<any[]>;
declare const ownerHeatmapAnalysisForDownload: (data: IOwnerAnalysis) => Promise<any[]>;
declare const ownerMentionedDayAnalysisForDownload: (data: IOwnerAnalysis) => Promise<any[]>;
declare const listTokenHolderForDownload: (data: IOwnerAnalysis) => Promise<any[]>;
declare const productAnalysis: (data: IMarketing) => Promise<{
    data: {
        performance: number;
        accessibility: number;
        bestpractices: number;
        seo: number;
        pwa: number;
    };
}>;
declare const ownerProductAnalysis: (data: IMarketing) => Promise<{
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
declare const ownerPerformanceAnalysis: (data: IMarketing) => Promise<{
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
declare const ownerAccessAnalysis: (data: IMarketing) => Promise<{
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
declare const ownerBestPracticesAnalysis: (data: IMarketing) => Promise<{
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
declare const ownerSeoAnalysis: (data: IMarketing) => Promise<{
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
declare const checkPermissions: (data: IMarketing) => Promise<{
    data: any;
}>;
declare const ownerVoting: (data: IOwnerAvgScore) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const ownerMarketingAnalysisDownload: (data: IOwnerAnalysis) => Promise<{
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
    }[];
}>;
declare const ownerOfficialAnalysisDownload: (data: IOwnerAnalysis) => Promise<{
    data: {
        totalResult: any;
        avgTotalResult: any;
        point: any;
        maxPoint: number;
    }[];
}>;
declare const ownerScoreSystemDownload: (data: IOwnerAnalysis) => Promise<{
    data: {
        paper_tokenomis: any;
        paper_introduction: any;
        paper_team: any;
        paper_roadmap: any;
        roadmap_period: any;
        roadmap_detail: any;
        roadmap_suitability: any;
    }[];
}>;
declare const ownerProductLightHouseAnalysis: (data: IMarketing) => Promise<{
    data: any;
}>;
declare const ownerProductHeaderAnalysis: (data: IMarketing) => Promise<{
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
declare const ownerProjectRanking: (data: IProjectRanking) => Promise<{
    maxPoint: number;
    count: any;
    maxPointInRank: any;
    current: number;
    limit: number;
    data: any[];
}>;
export { marketingAnalysis, ownerMarketingAnalysis, ownerHeatmapAnalysis, ownerScoreSystem, officialAnalysis, ownerOfficialAnalysis, productAnalysis, ownerProductAnalysis, ownerPerformanceAnalysis, ownerListTransactionTokenForDownload, ownerHeatmapAnalysisForDownload, ownerMentionedDayAnalysisForDownload, listTokenHolderForDownload, ownerAccessAnalysis, ownerBestPracticesAnalysis, ownerSeoAnalysis, checkPermissions, ownerVoting, ownerMarketingAnalysisDownload, ownerOfficialAnalysisDownload, ownerScoreSystemDownload, ownerProductLightHouseAnalysis, ownerProductHeaderAnalysis, ownerProjectRanking };
