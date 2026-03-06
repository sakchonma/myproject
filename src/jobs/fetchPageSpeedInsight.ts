import { FETCH_PAGE_SPEED } from "../consts/eventStatus"
import { fetchPageSpeedInsight } from "../helpers/analysis"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(FETCH_PAGE_SPEED, async (job, done) => {
    const getdate = new Date()
    const logInfo = FETCH_PAGE_SPEED + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await fetchPageSpeedInsight()
    done()
  })
  Agenda.every('0 0 * * *', FETCH_PAGE_SPEED)
  Agenda.start()
}