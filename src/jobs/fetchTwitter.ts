import { AugmentedAIRuntime } from "aws-sdk"
import { FETCH_TWITTER } from "../consts/eventStatus"
import { fetchTwitter } from "../helpers/analysis"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(FETCH_TWITTER, async (job, done) => {
    const getdate = new Date()
    const logInfo = FETCH_TWITTER + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await fetchTwitter()
    done()
  })
  Agenda.every('0 * * * *', FETCH_TWITTER)
  Agenda.start()
}