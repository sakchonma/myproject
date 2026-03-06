import moment from "moment"

const logger = (data: any, lavel: string) => {
  const dateNow = moment().format()
  const name: string = ""
  const config: string | undefined = process.env.DEBUG

  if (config == undefined || config != "1") {
    return
  }

  const ErrorData: any = new Error()
  switch (lavel) {
    case "error":
      console.error("Date : " + dateNow + " | " + JSON.stringify(data))
      console.error(ErrorData.stack)
      break
    case "info":
      console.log("Date : " + dateNow + " | " + JSON.stringify(data))
      break
    case "warn":
      console.warn("Date : " + dateNow + " | " + JSON.stringify(data))
      console.warn(ErrorData.stack)
      break
    default:
      break
  }
}

export default logger
