export declare const setHistoryProject: (data?: any) => Promise<any[]>;
export declare const setRoadmap: (data?: any) => Promise<any[]>;
export declare const setPartner: (data?: any) => Promise<any[]>;
export declare const setTeamAndAdvisor: (data?: any) => Promise<any[]>;
export declare const setProject: (data?: any) => Promise<any[]>;
export declare const setArticle: (data?: any) => Promise<any[]>;
export declare const setVotingContest: (data?: any) => Promise<any[]>;
export declare const voteContestProjRes: (data?: any) => Promise<any[]>;
export declare const getListProjectContestRadis: (nameRadis: String, queryContest?: any, query?: any, sort?: any, limit?: number, skip?: number) => Promise<any>;
export declare const getListProjectContest: (queryContest?: any, query?: any, sort?: any, limit?: number, skip?: number) => Promise<{
    data: any[];
    count: any[];
}>;
export declare const countDocumentsProjectContest: (queryContest?: any, query?: any, sort?: any) => Promise<any[]>;
export declare const setProjectFollow: (data?: any) => Promise<any[]>;
export declare const getListProjectRadis: (nameRadis: string) => Promise<any>;
export declare const getListProject: () => Promise<{
    data: any[];
}>;
