import { CLOSE_BANNER } from "../consts/eventStatus"
import { closeBanner } from "../helpers/banner"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(CLOSE_BANNER, async (job, done) => {
    const getdate = new Date()
    const logInfo = CLOSE_BANNER + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await closeBanner()
    done()
  })
  // Agenda.every('5 seconds', CLOSE_BANNER)
  Agenda.every('10 0,12 * * *', CLOSE_BANNER)
  // Agenda.every('1 hours', CLOSE_BANNER)
  Agenda.start()
}