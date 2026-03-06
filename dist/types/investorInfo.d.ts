import { ObjectId, Schema, Types } from "mongoose";
export interface ICreateInvestorInfo {
    key?: string;
    addressWallet?: string;
    name?: string;
    project?: string;
    contacts?: Array<IContacts>;
    information?: string;
    suggestions?: Array<String>;
    emailVerification?: string;
    address?: string;
    provide?: Array<String>;
}
export interface IUpdateInvestorInfo {
    address?: string;
    investorInfoId?: string;
    addressWallet?: string;
    name?: string;
    contacts?: Array<IContacts>;
    information?: string;
    suggestions?: string;
    emailVerification?: string;
}
export interface IDetailInvestorInfo {
    userId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
export interface IContacts {
    socialType?: String;
    url?: String;
}
