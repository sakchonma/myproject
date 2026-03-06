import { IOwnerAnalysis } from "../types/analysis";
export declare const ranking: (avg: number, maxValue: number, totalStep: number) => Promise<any[]>;
export declare const getPoint: (listPoint: any, value: number) => Promise<any>;
export declare const checkProjectAndProjectTemp: (data: IOwnerAnalysis) => Promise<{
    projectInfo: any;
    projectTempInfo: any;
}>;
export declare const ownerGetPageSpeed: (projectData: any, projectId: any) => Promise<any>;
export declare const ownerGetPageSpeedCategory: (projectData: any, projectId: any) => Promise<any>;
export declare const ownerGetPageSpeedHeader: (projectData: any, projectId: any) => Promise<any>;
export declare const fetchGoogle: () => Promise<boolean>;
export declare const fetchPageSpeedInsight: () => Promise<boolean>;
export declare const summaryProjectMarketing: () => Promise<boolean>;
export declare const fetchTwitter: () => Promise<boolean>;
