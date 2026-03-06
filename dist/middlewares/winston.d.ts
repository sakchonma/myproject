import winston from "winston";
import "winston-mongodb";
interface IMeta {
    meta?: string | null;
}
declare const logger: winston.Logger;
declare const loggerError: (n?: any, o?: any, m?: IMeta) => void;
declare const loggerWarn: (n?: any, o?: any, m?: IMeta) => void;
declare const loggerInfo: (n?: any, o?: any, m?: IMeta) => void;
declare const loggerDebug: (n?: any, o?: any, m?: IMeta) => void;
declare const loggerHttp: (n?: any, o?: any, m?: IMeta) => void;
declare const loggerVerbose: (n?: any, o?: any, m?: IMeta) => void;
declare const loggerSilly: (n?: any, o?: any, m?: IMeta) => void;
declare const loggerConsole: (n: any, o?: any) => void;
declare const loggerClose: () => void;
export { logger, loggerWarn, loggerError, loggerInfo, loggerDebug, loggerHttp, loggerClose, loggerVerbose, loggerSilly, loggerConsole };
