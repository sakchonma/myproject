declare const isValidUrl: (urlString: any) => Promise<boolean>;
declare const showAsPassed: (audit: any) => Promise<boolean>;
declare const getWastedMs: (audit: any) => any;
declare const classifyPerformanceAudit: (group: any, audit: any) => Promise<"load-opportunity" | "diagnostic">;
declare const summaryProjectProduct: () => Promise<boolean>;
declare const getClumpIdForAuditRef: (auditRef: any) => Promise<any>;
declare const auditCategory: (audits: any, auditRefs: any) => Promise<{
    passed: any[];
    notApplicable: any[];
    failed: any[];
    manual: any[];
}>;
declare const calculateRating: (score: any, scoreDisplayMode: any) => Promise<string>;
export { summaryProjectProduct, classifyPerformanceAudit, showAsPassed, getWastedMs, getClumpIdForAuditRef, auditCategory, isValidUrl, calculateRating };
