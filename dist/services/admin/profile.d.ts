import { IToken, IAuthAdmin, IProfileUserAdminList } from "../../types/profile";
declare const authenticate: (data: IAuthAdmin) => Promise<{
    data: {
        address: any;
        username: any;
        image: any;
        email: any;
        role: any;
        level: any;
        judges: {};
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
        judges: {};
        jwtToken: never;
    };
    refreshToken: any;
}>;
declare const listProfileUserAdmin: (data: IProfileUserAdminList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const logout: (data: IToken) => Promise<{
    data: {
        message: string;
    };
    refreshToken: string;
}>;
export { refreshToken, authenticate, listProfileUserAdmin, logout, };
