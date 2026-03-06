import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateProject {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    nameToken?: string;
    position?: string;
    verifyOwnerProject?: string;
    verifyCodeOwnerProject?: string;
    whitePaper?: string;
    onePager?: string;
    tokenomics?: string;
    addressToken?: string;
    description?: string;
    icon?: string;
    onChain?: string;
    onChainId?: string;
    startDate?: number;
    tags?: Array<string>;
    contacts?: Array<IContacts>;
    statusApprove?: string;
    supply?: string;
    maxSupply?: string;
    totalSupply?: string;
    exchange?: Array<IExchange>;
    headerImg?: string;
    thumbnail?: string;
    statusProject?: string;
    isFreeToPlay?: boolean;
}
export interface IExchange {
    symbol?: string;
    tradingPair?: string;
    name?: string;
}
export interface IUpdateProject {
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    nameToken?: string;
    position?: string;
    verifyOwnerProject?: string;
    verifyCodeOwnerProject?: string;
    whitePaper?: string;
    onePager?: string;
    tokenomics?: string;
    addressToken?: string;
    description?: string;
    icon?: string;
    onChain?: string;
    onChainId?: string;
    startDate?: number;
    tags?: Array<string>;
    contacts?: Array<IContacts>;
    statusApprove?: string;
    supply?: string;
    maxSupply?: string;
    totalSupply?: string;
    exchange?: Array<IExchange>;
    statusProject?: string;
    isFreeToPlay?: boolean;
}
export interface IContacts {
    socialType?: string;
    url?: string;
}
export interface IProjectList {
    tags?: string;
    onChain?: string;
    statusApprove?: string;
    page?: number;
    address?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    nameToken?: string;
    limit?: number;
    sort?: string;
}
export interface IQuery {
    tags?: any;
    onChain?: any;
    statusApprove?: any;
    page?: number;
    sort?: string;
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: any;
    nameToken?: any;
    fromFeature?: any;
}
export interface IApprove {
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    statusApprove?: string;
    text?: string;
}
export interface IProjectEvent {
    profileId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    action?: string;
    tempPartnerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string | null;
    tempRoadmapId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string | null;
    tempArticleId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string | null;
    tempTeamAndAdvisor?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string | null;
    icoTempTeamAndAdvisor?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string | null;
    bannerId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string | null;
    status?: string;
    event?: string;
    text?: string;
}
export interface IHistoryProjectList {
    page?: number;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    limit?: number;
    address?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IQueryTemp {
    page?: number;
    sort?: string;
    projectTemp?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IVerifyEmail {
    address?: string;
    email?: string;
}
export interface IUpdateProject {
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    nameToken?: string;
    position?: string;
    verifyOwnerProject?: string;
    verifyCodeOwnerProject?: string;
    whitePaper?: string;
    onePager?: string;
    tokenomics?: string;
    addressToken?: string;
    description?: string;
    icon?: string;
    onChain?: string;
    onChainId?: string;
    startDate?: number;
    tags?: Array<string>;
    contacts?: Array<IContacts>;
    statusApprove?: string;
    supply?: string;
    maxSupply?: string;
    totalSupply?: string;
    exchange?: Array<IExchange>;
    headerImg?: string;
    thumbnail?: string;
    statusProject?: string;
    isFreeToPlay?: boolean;
}
export interface IFetchFromCoinMarketCap {
    userId?: string;
    categoryId?: string;
}
export interface IFetchFromUAT {
    userId?: string;
}
export interface IProjectFromList {
    tags?: string;
    onChain?: string;
    statusApprove?: string;
    page?: number;
    address?: string;
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    name?: string;
    nameToken?: string;
    limit?: number;
}
export interface IApproveProjectFrom {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    statusApprove?: string;
}
