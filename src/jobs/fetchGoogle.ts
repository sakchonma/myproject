import { FETCH_GOOGLE } from "../consts/eventStatus"
import { fetchGoogle } from "../helpers/analysis"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(FETCH_GOOGLE, async (job, done) => {
    const getdate = new Date()
    const logInfo = FETCH_GOOGLE + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await fetchGoogle()
    done()
  })
  Agenda.every('0 0 * * *', FETCH_GOOGLE)
  Agenda.start()
}