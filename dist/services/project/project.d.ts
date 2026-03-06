import { IDetailProject, IProjectFollow, IProjectLike, IProjectList, IProjectListFollow } from "../../types/project";
import { IPartnerList } from "../../types/partner";
import { ITeamAndAdvisorList } from "../../types/teamAndAdvisor";
import { IRoadmapList } from "../../types/roadmap";
import { IArticleList } from "../../types/article";
declare const detailProject: (data: IDetailProject) => Promise<{
    data: {
        _id: any;
        name: any;
        nameToken: any;
        description: any;
        icon: any;
        view: any;
        whitePaper: any;
        onePager: any;
        tokenomics: any;
        supply: any;
        maxSupply: any;
        totalSupply: any;
        summary: any;
        exchange: any[];
        rating: any;
        countVoting: any;
        like: any;
        follow: any;
        isLike: boolean;
        isFollow: boolean;
        profile: any;
        projectTempId: any;
        change24Percent: any;
        marketCap: any;
        price: any;
        priceBTC: any;
        volValue: any;
        onChain: any;
        chainImage: any;
        tags: any;
        contacts: any;
        statusApprove: any;
        headerImg: any;
    };
}>;
declare const detailAllPartner: (data: IPartnerList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailAllRoadmap: (data: IRoadmapList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listProject: (data: IProjectList) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const likeProject: (data: IProjectLike) => Promise<{
    data: {
        projectId: any;
        statusLike: boolean;
        address: string;
        like: any;
    };
}>;
declare const followProject: (data: IProjectFollow) => Promise<{
    data: {
        projectId: any;
        statusFollow: boolean;
        address: String;
        follow: any;
    };
}>;
declare const detailAllArticle: (data: IArticleList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listProjectFollow: (data: IProjectListFollow) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailAllTeamAndAdvisor: (data: ITeamAndAdvisorList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { detailAllRoadmap, detailAllPartner, detailProject, listProject, likeProject, followProject, detailAllArticle, listProjectFollow, detailAllTeamAndAdvisor };
