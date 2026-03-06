import { IProjectCommentList, IProjectCommentBan } from "../../types/comment";
declare const commentListServices: (data: IProjectCommentList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const commentBanServices: (data: IProjectCommentBan) => Promise<{
    data: any;
}>;
declare const commentListReportServices: (data: any) => Promise<{
    count: number;
    current: any;
    limit: any;
    data: any;
}>;
export { commentListServices, commentBanServices, commentListReportServices };
