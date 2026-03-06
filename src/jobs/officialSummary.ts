import { OFFICIAL_SUMMARY } from "../consts/eventStatus"
import { summaryProjectOfficial } from "../helpers/official"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(OFFICIAL_SUMMARY, async (job, done) => {
    const getdate = new Date()
    const logInfo = OFFICIAL_SUMMARY + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await summaryProjectOfficial()
    done()
  })
  Agenda.every('5 0 * * *', OFFICIAL_SUMMARY)
  Agenda.start()
}