import { MARKETING_SUMMARY } from "../consts/eventStatus"
import { summaryProjectMarketing } from "../helpers/analysis"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(MARKETING_SUMMARY, async (job, done) => {
    const getdate = new Date()
    const logInfo = MARKETING_SUMMARY + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await summaryProjectMarketing()
    done()
  })
  Agenda.every('5 * * * *', MARKETING_SUMMARY)
  Agenda.start()
}