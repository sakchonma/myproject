
import bannerModel from "../models/banner"
import {
  loggerInfoService
} from '../middlewares/log'


const closeBanner = async () => {
  try {
    const atTime = new Date().getTime()
    const agendaEnv = process.env.AGENDA || null
    if (agendaEnv == "1") {
      const result = await bannerModel.find({
        endAt: {
          $lte: atTime
        },
        active: true
      })
        .sort({ index: 1 })
        .select({
          title: 1,
        })
        .lean()
      await bannerModel.updateMany({
        endAt: {
          $lte: atTime
        },
        active: true
      }, {
        $set: {
          active: false,
          updatedAt: new Date().getTime()
        }
      })
      let logBanner = ""
      for (let index = 0; index < result.length; index++) {
        logBanner += `   ${result[index]._id},\n`
      }
      loggerInfoService(`Function Close banner \n bannerId: [ \n ` + logBanner + `] `, 'BANNER')
      return true
    }
    return true
  } catch (error) {
    return false
  }
}

export {
  closeBanner
}