import { FETCH_PROJECT_PRICE } from "../consts/eventStatus"
import { fetchProjectPrice } from "../helpers/exchange"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(FETCH_PROJECT_PRICE, async (job, done) => {
    const getdate = new Date()
    const logInfo = FETCH_PROJECT_PRICE + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await fetchProjectPrice()
    done()
  })
  Agenda.every('0 * * * *', FETCH_PROJECT_PRICE)
  Agenda.start()
}