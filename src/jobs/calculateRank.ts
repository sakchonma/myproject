import { CAL_RANK } from "../consts/eventStatus"
import { jobCalculateProjectRanking } from "../helpers/projectRanking"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(CAL_RANK, async (job, done) => {
    const getdate = new Date()
    const logInfo = CAL_RANK + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await jobCalculateProjectRanking()
    done()
  })
  Agenda.every('0 2 * * *', CAL_RANK)
  Agenda.start()
}