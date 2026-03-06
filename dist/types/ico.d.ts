import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateIcoMoc {
    icoId?: String;
    nameIco?: String;
}
export interface IActiveIcoAdmin {
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    active?: boolean;
}
export interface IApproveIco {
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    statusApprove?: string;
    text?: string;
}
export interface IDetailIco {
    icoId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    nameTokenIco?: String;
    address?: String;
    ipAddress?: String;
}
export interface IListIcoOwner {
    address?: String;
    page?: number;
    limit?: number;
    sort?: string;
    sortBy?: number;
}
export interface IQueryListOwner {
    profile?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    page?: number;
    limit?: number;
}
export interface IListIcoAdmin {
    page?: number;
    limit?: number;
    sort?: string;
    sortBy?: number;
    statusApprove?: string;
}
export interface IQueryListAdmin {
    page?: number;
    limit?: number;
    statusApprove?: string;
}
export interface IDetailIcoTemp {
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
}
export interface IIcoTemp {
    portion: number;
    interval: number;
}
export interface ICreateIcoTemp {
    address?: String;
    position?: String;
    verifyOwnerProject?: String;
    verifyCodeOwnerProject?: String;
    icon?: String;
    headerImg?: String;
    thumbnail?: String;
    nameIco?: String;
    nameTokenIco?: String;
    addressTokenIco?: String;
    symbol?: String;
    whitePaper?: String;
    onePager?: String;
    tokenomics?: String;
    fundraiseGoal?: number;
    rate: number;
    limitBuyingPerUser: number;
    onChain?: string;
    onChainId?: string;
    tags?: Array<String>;
    roundPaid?: Array<IIcoTemp>;
    saleEnd?: number;
    saleStart?: number;
    statusApprove?: String;
    descriptionMutiple?: Array<IDescription>;
    contacts?: Array<IContacts>;
    addressTokenStableCoin: string;
    symbolStableCoin: string;
    stableCoinId: string;
}
export interface IUpdateIcoTemp {
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: String;
    position?: String;
    verifyOwnerProject?: String;
    verifyCodeOwnerProject?: String;
    icon?: String;
    headerImg?: String;
    thumbnail?: String;
    nameIco?: String;
    nameTokenIco?: String;
    addressTokenIco?: String;
    symbol?: String;
    whitePaper?: String;
    onePager?: String;
    tokenomics?: String;
    fundraiseGoal?: number;
    rate: number;
    limitBuyingPerUser: number;
    onChain?: string;
    tags?: Array<String>;
    roundPaid?: Array<IIcoTemp>;
    saleEnd?: number;
    saleStart?: number;
    statusApprove?: String;
    descriptionMutiple?: Array<IDescription>;
    contacts?: Array<IContacts>;
    addressTokenStableCoin: string;
    symbolStableCoin: string;
    stableCoinId: string;
    onChainId: string;
}
export interface IContacts {
    socialType?: String;
    url?: String;
}
export interface IDescription {
    nameDescription?: String;
    description?: String;
}
export interface IListIco {
    tags?: string;
    page?: number;
    limit?: number;
    sort?: string;
    type?: string;
    search?: string;
    sortAsc?: boolean;
    onChain?: string;
}
export interface IQuery {
    tags?: any;
    page?: number;
    sort?: string;
    address?: string;
    active?: boolean;
    nameIco?: any;
    nameTokenIco?: any;
    $or?: any;
    onChain?: string;
    saleStart?: any;
    saleEnd?: any;
    isPublish?: boolean;
}
export interface IQueryContest {
    endTimeAt?: any;
    startTimeAt?: any;
    active?: boolean;
    type?: string;
}
export interface ISaveIcoTransaction {
    ico?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    amount?: string;
    address?: string;
}
export interface IListMyIco {
    page?: number;
    limit?: number;
    sort?: string;
    sortAsc?: boolean;
    address?: string;
}
export interface IRefundIco {
    icoId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
}
export interface IDetailMyIco {
    ico?: string;
    address?: string;
}
export interface IListEndPaidIco {
    tags?: string;
    page?: number;
    limit?: number;
    sort?: string;
    type?: string;
    search?: string;
    sortAsc?: boolean;
    onChain?: string;
}
export interface IListEndPaidQuery {
    tags?: any;
    page?: number;
    sort?: string;
    address?: string;
    active?: boolean;
    nameIco?: any;
    nameTokenIco?: any;
    $or?: any;
    onChain?: string;
    saleEnd?: any;
    isPublish?: boolean;
}
export interface IUpdateStatusApproveIcoTemp {
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    statusApprove?: string;
    address?: string;
}
export interface IUpdateSwapToken {
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    isSwapToken?: string;
    address?: string;
}
export interface IUpdateTime {
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    time?: number;
}
export interface IUpdatePublishIco {
    icoTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    address?: string;
}
