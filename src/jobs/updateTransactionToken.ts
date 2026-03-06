import { UPDATE_TRANSACTIONTOKEN } from "../consts/eventStatus"
import { jobTransaction } from "../helpers/transactionToken"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(UPDATE_TRANSACTIONTOKEN, async (job, done) => {
    const getDate = new Date()
    const logInfo = UPDATE_TRANSACTIONTOKEN + ' (' +
      (getDate.getHours() < 10 ? '0' + getDate.getHours() : getDate.getHours()) + ':' +
      (getDate.getMinutes() < 10 ? '0' + getDate.getMinutes() : getDate.getMinutes()) + ':' +
      (getDate.getSeconds() < 10 ? '0' + getDate.getSeconds() : getDate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await jobTransaction()
    done()
  })
  //   Agenda.every('5 seconds', UPDATE_TRANSACTIONTOKEN)
  Agenda.every('0 0 * * *', UPDATE_TRANSACTIONTOKEN)
  Agenda.start()
}