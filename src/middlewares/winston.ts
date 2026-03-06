import winston, { format } from "winston"
// import LogzioWinstonTransport from "winston-logzio"
import "winston-mongodb"

// const logzioWinstonTransport = new LogzioWinstonTransport({
//   level: "info",
//   name: "winston_logzio",
//   token: process.env.LOGZ_SHIPPING_TOKEN,
//   host: process.env.LOGZ_LISTENER_HOST,
// })

interface IMeta {
  meta?: string | null
}

const mongoDBWinstonTransport = new winston.transports.MongoDB({
  db: process.env.DB_DEV_URI,
  options: {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    // useFindAndModify: false,
    // useCreateIndex: true
  },
  label: "API",
  collection: "logs",
  capped: true,
  metaKey: "meta"
})

const logger = winston.createLogger({
  format: format.combine(
    format.splat(),
    format.simple()
  ),
  transports: [
    new winston.transports.Console(),
    // logzioWinstonTransport,
    mongoDBWinstonTransport,
  ],
})

const loggerFormat = (
  _type?: string,
  _name?: any,
  _message?: any,
  _meta?: IMeta,
) => {
  const type = _type || "info"
  let splat = _name && _message ? "%s %s" : "%s"
  let meta: any = null

  if (
    typeof _message === "object" &&
    _message.hasOwnProperty('meta')
  ) {
    meta = { meta: _message.meta }
    splat = "%s"
    _message = null
  }

  if (
    !meta &&
    typeof _meta === "object" &&
    _meta.hasOwnProperty('meta')
  ) {
    meta = { meta: _meta.meta }
  }

  if (
    _name &&
    _message
  ) {
    logger.log(type, splat, _name, _message, meta)
  } else if (
    _name &&
    !_message
  ) {
    logger.log(type, splat, _name, meta)
  } else if (
    !_name &&
    _message
  ) {
    logger.log(type, splat, _message, meta)
  }

  // if (_name && _message) {
  //   console.log(_name, _message)
  // } else if ((_name && !_message)) {
  //   console.log(_name)
  // } else if ((!_name && _message)) {
  //   console.log(_message)
  // }
}

const loggerError = (
  n?: any,
  o?: any,
  m?: IMeta
) => {
  loggerFormat("error", n, o, m)
}

const loggerWarn = (
  n?: any,
  o?: any,
  m?: IMeta
) => {
  loggerFormat("warn", n, o, m)
}

const loggerInfo = (
  n?: any,
  o?: any,
  m?: IMeta
) => {
  loggerFormat("info", n, o, m)
}

const loggerDebug = (
  n?: any,
  o?: any,
  m?: IMeta
) => {
  loggerFormat("debug", n, o, m)
}

const loggerHttp = (
  n?: any,
  o?: any,
  m?: IMeta
) => {
  loggerFormat("http", n, o, m)
}

const loggerVerbose = (
  n?: any,
  o?: any,
  m?: IMeta
) => {
  loggerFormat("verbose", n, o, m)
}

const loggerSilly = (
  n?: any,
  o?: any,
  m?: IMeta
) => {
  loggerFormat("silly", n, o, m)
}

const loggerConsole = (n: any, o?: any) => {
  if (o) {
    console.log(n, o)
  } else {
    console.log(n)
  }
}

const loggerClose = () => {
  winston.remove(winston.transports.Console)
}

export {
  logger,
  loggerWarn,
  loggerError,
  loggerInfo,
  loggerDebug,
  loggerHttp,
  loggerClose,
  loggerVerbose,
  loggerSilly,
  loggerConsole
}