import { CHECK_BLOG_REWARD } from "../consts/eventStatus"
import { jobCheckBlogReward } from "../helpers/blog"
import {
  loggerInfoService
} from '../middlewares/log'

export default (Agenda) => {
  Agenda.define(CHECK_BLOG_REWARD, async (job, done) => {
    const getdate = new Date()
    const logInfo = CHECK_BLOG_REWARD + ' (' +
      (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
      (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
      (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') '

    loggerInfoService(logInfo, 'JOBS')
    await jobCheckBlogReward()
    done()
  })
  Agenda.every('0 */2 * * *', CHECK_BLOG_REWARD)
  Agenda.start()
}