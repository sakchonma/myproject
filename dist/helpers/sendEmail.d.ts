import { IMail } from "../types/email";
declare const sendEmail: (mailOptions: IMail) => Promise<void>;
declare const emailTemplate: (content: string) => string;
export { sendEmail, emailTemplate };
