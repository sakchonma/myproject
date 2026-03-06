export interface IMail {
    from?: {
        email: string;
        name: string;
    };
    to: string;
    subject: string;
    text?: string;
    html: string;
}
