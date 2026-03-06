import { PRODUCT_SUMMARY } from "../consts/eventStatus"
import { summaryProjectProduct } from "../helpers/product"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(PRODUCT_SUMMARY, async (job, done) => {
    const getdate = new Date()
    const logInfo = PRODUCT_SUMMARY + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await summaryProjectProduct()
    done()
  })
  Agenda.every('0 1 * * *', PRODUCT_SUMMARY)
  Agenda.start()
}