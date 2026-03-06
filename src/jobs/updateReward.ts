import { UPDATE_REWARD } from "../consts/eventStatus"
import { updateRewardPerTokenPerHour } from "../helpers/contract/stakingLevel"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(UPDATE_REWARD, async (job, done) => {
    const getDate = new Date()
    const logInfo = UPDATE_REWARD + ' (' +
      (getDate.getHours() < 10 ? '0' + getDate.getHours() : getDate.getHours()) + ':' +
      (getDate.getMinutes() < 10 ? '0' + getDate.getMinutes() : getDate.getMinutes()) + ':' +
      (getDate.getSeconds() < 10 ? '0' + getDate.getSeconds() : getDate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await updateRewardPerTokenPerHour()
    done()
  })
  //   Agenda.every('5 seconds', UPDATE_REWARD)
  Agenda.every('0 0 * * 0', UPDATE_REWARD)
  // Agenda.every('20 * * * *', UPDATE_REWARD)
  Agenda.start()
}