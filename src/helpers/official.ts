import projectModel from "../models/project"

import {
  TOTAL_STEP
} from "../consts/analysis"

import {
  ranking
} from "../helpers/analysis"

import OfficialModel from "../models/official"
import GoogleModel from "../models/google"

import {
  loggerErrorService,
} from '../middlewares/log'
const FIXEDPOINT = 2

const summaryProjectOfficial = async () => {
  try {
    const allProject = await projectModel.find({
      active: true
    })
    const agendaEnv = process.env.AGENDA || null

    if (agendaEnv == "1") {
      let totalResult = 0
      let totalAccount = 0
      let maxTotalResult = 0
      for (let index = 0; index < allProject.length; index++) {
        const googleProject = await GoogleModel.findOne({ project: allProject[index]._id })
        if (!googleProject) {
          continue
        }

        if (googleProject.totalResult > maxTotalResult) {
          maxTotalResult = googleProject.totalResult
        }
        totalAccount += 1
        totalResult += googleProject.totalResult
      }

      const avgTotalResult = totalResult / totalAccount
      const points = await ranking(avgTotalResult, maxTotalResult, TOTAL_STEP)
      const dateTime = new Date().getTime()
      const newOfficial: any = new OfficialModel({
        avgTotalResult: (totalResult / totalAccount).toFixed(FIXEDPOINT),
        totalAccount,
        maxTotalResult,
        points,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await newOfficial.save()
    }
    return true
  }
  catch (error: any) {
    loggerErrorService(
      "cal Error:" + (error.message ? error.message : error), 'Marketing Summary'
    )
    return false
  }
}

export {
  summaryProjectOfficial,
}