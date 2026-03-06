declare const generateJwtToken: (address: any) => never;
declare const generateRefreshToken: (profileId: any, ipAddress: any) => import("../types/refreshToken").RefreshToken;
declare const setTokenCookie: (res: any, token: any) => void;
declare const setTokenCookieAdmin: (res: any, token: any) => void;
declare const generateJwtTokenForOpenApi: (userId: any) => never;
export { generateJwtToken, generateRefreshToken, setTokenCookie, setTokenCookieAdmin, generateJwtTokenForOpenApi };
