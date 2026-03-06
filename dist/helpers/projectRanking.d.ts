declare const getTwitterAnalysis: (projectData: any) => Promise<number>;
declare const getVoteProjectAnalytics: (projectData: any) => Promise<number>;
declare const getGoogleKeywordResult: (projectData: any) => Promise<number>;
declare const getWebsiteAnalysis: (projectData: any) => Promise<number>;
declare const jobCalculateProjectRanking: () => Promise<boolean>;
export { jobCalculateProjectRanking, getTwitterAnalysis, getVoteProjectAnalytics, getGoogleKeywordResult, getWebsiteAnalysis };
