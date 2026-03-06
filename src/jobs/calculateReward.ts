import { CAL_REWARD } from "../consts/eventStatus"
import { calculateReward } from "../helpers/reward"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(CAL_REWARD, async (job, done) => {
    // Get current day
    const getdate = new Date()
    const logInfo = CAL_REWARD + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await calculateReward()
    done()
  })

  // Set time run job At minute 10, 20, 30, 40, and 50. EX at 2022-07-11 15:10:00
  Agenda.every('10,20,30,40,50 * * * *', CAL_REWARD)
  // Agenda.every('80 seconds', CAL_REWARD)
  // Agenda.every('20 * * * *', CAL_REWARD)
  Agenda.start()
}