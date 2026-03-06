import { CAL_RATING } from "../consts/eventStatus"
import { calculateProjectRating } from "../helpers/rating"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(CAL_RATING, async (job, done) => {
    // Get current day
    const getdate = new Date()
    const logInfo = CAL_RATING + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '
    loggerInfoService(logInfo, 'JOBS')
    await calculateProjectRating()
    done()
  })

  // Set time run job At minute 2, 17, 32, and 47. EX at 2022-07-11 15:02:00
  Agenda.every('2,17,32,47 * * * *', CAL_RATING)
  // Agenda.every('70 seconds', CAL_RATING)
  // Agenda.every('1 hours', CAL_RATING)
  Agenda.start()
}