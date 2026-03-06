import { CAL_VOTE } from "../consts/eventStatus"
import { calculateProject } from "../helpers/vote"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(CAL_VOTE, async (job, done) => {
    // Get current day
    const getdate = new Date()
    const logInfo = CAL_VOTE + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await calculateProject()
    done()
  })

  // Set time run job At At minute 0, 15, 30, and 45. EX at 2022-07-11 15:15:00
  Agenda.every('0,15,30,45 * * * *', CAL_VOTE)
  // Agenda.every('60 seconds', CAL_VOTE)
  // Agenda.every('1 hours', CAL_VOTE)
  Agenda.start()
}