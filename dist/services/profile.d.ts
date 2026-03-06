import { ICreateProfile, IToken, IAuth, IVerifyJudges, IVerifyEmail, IUpdateJudgesProfile, IFilterAddressByEmail, IUpdateProfile } from "../types/profile";
declare const createProfile: (data: ICreateProfile) => Promise<{
    data: {
        address: any;
        name: any;
        image: any;
        email: any;
        role: any;
        level: any;
        judges: {};
        jwtToken: never;
    };
    refreshToken: String;
}>;
declare const sendEmailVerifileCode: (data: IVerifyEmail) => Promise<{
    data: {
        idVerify: any;
        sendEmail: boolean;
    };
}>;
declare const sendEmailVerifileCodeJudges: (data: IVerifyEmail) => Promise<{
    data: {
        idVerify: any;
        sendEmail: boolean;
    };
}>;
declare const authenticate: (data: IAuth) => Promise<{
    data: {
        openapi: {
            isRegistered: boolean;
            hasKey: any;
        };
        address: any;
        name: any;
        image: any;
        email: any;
        role: any;
        level: any;
        socials: {
            discord: any;
            telegram: any;
        };
        judges: {
            _id: any;
            firstName: any;
            lastName: any;
            citizenPhoto: any;
            phone: any;
            email: any;
            profileVerifyCodePhoto: any;
            verifyCodeJudges: any;
            status: any;
            active: any;
        } | {
            _id?: undefined;
            firstName?: undefined;
            lastName?: undefined;
            citizenPhoto?: undefined;
            phone?: undefined;
            email?: undefined;
            profileVerifyCodePhoto?: undefined;
            verifyCodeJudges?: undefined;
            status?: undefined;
            active?: undefined;
        };
        jwtToken: never;
    };
    refreshToken: String;
}>;
declare const refreshToken: (data: IToken) => Promise<{
    data: {
        address: any;
        username: any;
        image: any;
        email: any;
        role: any;
        level: any;
        judges: {
            firstName: any;
            lastName: any;
            citizenPhoto: any;
            phone: any;
            email: any;
            profileVerifyCodePhoto: any;
            verifyCodeJudges: any;
            status: any;
            active: any;
        } | {
            firstName?: undefined;
            lastName?: undefined;
            citizenPhoto?: undefined;
            phone?: undefined;
            email?: undefined;
            profileVerifyCodePhoto?: undefined;
            verifyCodeJudges?: undefined;
            status?: undefined;
            active?: undefined;
        };
        jwtToken: never;
    };
    refreshToken: any;
}>;
declare const detailProfile: (data: IAuth) => Promise<{
    data: {
        openapi: {
            isRegistered: boolean;
        };
        address: any;
        name: any;
        username: any;
        email: any;
        image: any;
        role: any;
        level: any;
        socials: {
            discord: any;
            telegram: any;
        };
        createdAt: number;
        judges: {
            _id: any;
            firstName: any;
            lastName: any;
            citizenPhoto: any;
            phone: any;
            email: any;
            profileVerifyCodePhoto: any;
            verifyCodeJudges: any;
            linkIn: any;
            imageLinkin: any;
            status: any;
            active: any;
            createdAt: number;
        } | {
            _id?: undefined;
            firstName?: undefined;
            lastName?: undefined;
            citizenPhoto?: undefined;
            phone?: undefined;
            email?: undefined;
            profileVerifyCodePhoto?: undefined;
            verifyCodeJudges?: undefined;
            linkIn?: undefined;
            imageLinkin?: undefined;
            status?: undefined;
            active?: undefined;
            createdAt?: undefined;
        };
    };
}>;
declare const verifyJudges: (data: IVerifyJudges) => Promise<{
    data: {
        address: any;
        name: any;
        image: any;
        email: any;
        role: any;
        level: any;
        judges: {
            id: any;
            firstName: any;
            lastName: any;
            citizenPhoto: any;
            phone: any;
            linkIn: String;
            imageLinkin: String;
            status: string;
        };
    };
}>;
declare const deleteProfile: (data: IAuth) => Promise<{
    data: {
        delete: boolean;
    };
}>;
declare const updateJudgesProfile: (data: IUpdateJudgesProfile) => Promise<{
    data: {
        _id: any;
        email: any;
        firstName: any;
        lastName: any;
        phone: any;
        status: any;
        linkIn: any;
        imageLinkin: any;
    };
}>;
declare const test: () => Promise<string>;
declare const addUserContract: () => Promise<{
    data: any[];
}>;
declare const revokeToken: ({ token, ipAddress }: {
    token: any;
    ipAddress: any;
}) => Promise<void>;
declare const filterAddressByEmail: (data: IFilterAddressByEmail) => Promise<{
    data: any[];
}>;
declare const logout: (data: IToken) => Promise<{
    data: {
        message: string;
    };
    refreshToken: string;
}>;
declare const updateProfile: (data: IUpdateProfile) => Promise<{
    data: {
        name: any;
        image: any;
        role: any;
        message: string;
    };
}>;
declare const getAvatarList: () => Promise<{
    data: string[];
}>;
export { test, createProfile, refreshToken, authenticate, sendEmailVerifileCode, detailProfile, verifyJudges, deleteProfile, sendEmailVerifileCodeJudges, updateJudgesProfile, addUserContract, revokeToken, filterAddressByEmail, logout, updateProfile, getAvatarList };
