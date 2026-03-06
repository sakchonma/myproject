export declare const checkTokenStandard: (token: string) => Promise<boolean>;
export declare const checkCorrectAmount: (token: string, amount: number) => Promise<{
    valid: boolean;
    message: string;
}>;
