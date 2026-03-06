import { IRegisterOpenApi, ISendMailVerifyCode, IDetailRegisterKey, IRegenerateKey, ISendMailVerifyCodeRegenerate, IGenerateKey, IUpdateKey } from "../../types/openApi";
declare const registerOpenApi: (data: IRegisterOpenApi) => Promise<{
    data: {
        description: string;
    };
}>;
declare const sendMailVerifyCode: (data: ISendMailVerifyCode) => Promise<{
    data: {
        idVerify: any;
        description: string;
    };
}>;
declare const detailRegisterKey: (data: IDetailRegisterKey) => Promise<{
    data: any[];
}>;
declare const regenerateKey: (data: IRegenerateKey) => Promise<{
    data: {
        key: any;
        expired: any;
        description: string;
    };
}>;
declare const sendMailVerifyCodeRegenerate: (data: ISendMailVerifyCodeRegenerate) => Promise<{
    data: {
        idVerify: any;
        description: string;
    };
}>;
declare const getFeatures: () => Promise<{
    data: any;
}>;
declare const generateKey: (data: IGenerateKey) => Promise<{
    data: {
        key: any;
        expired: any;
        description: string;
    };
}>;
declare const updateKey: (data: IUpdateKey) => Promise<{
    data: {
        key: any;
        expired: any;
        callBack: any;
    };
}>;
export { registerOpenApi, sendMailVerifyCode, detailRegisterKey, regenerateKey, sendMailVerifyCodeRegenerate, getFeatures, generateKey, updateKey, };
