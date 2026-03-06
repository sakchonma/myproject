import axios from "axios"
import { IOwnerAnalysis } from "../types/analysis"
import ProjectModel from "../models/project"
import ProjectTempModel from "../models/projectTemp"
import MarketingModel from "../models/marketing"
import TwitterModel from "../models/twitter"
import TwitterPerDayModel from "../models/twitterPerDay"
import TwitterPerHourModel from "../models/twitterPerHour"
import PageSpeedModel from "../models/pageSpeedInsight"
import projectModel from "../models/project"
import googleModel from "../models/google"
import pageSpeedInsightModel from "../models/pageSpeedInsight"

import {
  loggerErrorService,
} from '../middlewares/log'
import {
  isValidUrl
} from "../helpers/product"
import {
  SOCIALTYPE
} from "../consts/project"
import {
  TOTAL_STEP
} from "../consts/analysis"
import {
  getTotalSearchResult
} from "./google"
import {
  getPageSpeedInsight
} from "./pageSpeedInsight"
import {
  getTotalTweetRecentApi,
  getUserLookupApi
} from "./twitter"
import {
  DAYS_OF_WEEK,
  FETCH_TYPE
} from "../consts/twitter"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

export const ranking = async (avg: number, maxValue: number, totalStep: number) => {
  try {
    let arrayRank = []
    let mean = (totalStep / 2)
    const valuePerStepBefore = (avg) / mean
    for (let i = 0; i < mean; i++) {
      const rankValue = (valuePerStepBefore * (i + 1))
      arrayRank.push({ point: i + 1, value: rankValue })
    }

    const valuePerStepAfter = (maxValue - avg) / mean
    for (let i = 0; i < mean; i++) {
      const rankValue = (avg + (valuePerStepAfter * (i + 1)))
      arrayRank.push({ point: mean + i + 1, value: rankValue })
    }
    return arrayRank
  } catch {
    return []
  }
}

export const getPoint = async (listPoint: any, value: number) => {
  try {
    let descListPoint = listPoint.reverse()
    let pointLevel = descListPoint.find(point => point.value <= value)
    if (!pointLevel) {
      return 0
    }
    return pointLevel.point
  } catch {
    return 0
  }
}

export const checkProjectAndProjectTemp = async (data: IOwnerAnalysis) => {
  try {
    const {
      projectId,
      projectTempId
    } = data
    if (!projectId && !projectTempId) {
      throw `Either project or project temp must be submitted.`
    }
    let projectTempInfo: any
    let projectInfo: any

    if (projectTempId && !projectId) {
      projectTempInfo = await ProjectTempModel.findById(projectTempId)
        .populate({
          path: 'onChainId',
          select: 'chainId'
        }).lean()
      if (!projectTempInfo) {
        throw `Project temp is not found`
      }
      projectInfo = await ProjectModel.findById(projectTempInfo.project)
        .populate({
          path: 'onChainId',
          select: 'chainId'
        }).lean()
      if (!projectInfo) {
        throw `Project is not found find by project temp!`
      }
    }

    if (projectId && !projectTempId) {
      projectInfo = await ProjectModel.findOne({ _id: projectId })
        .populate({
          path: 'onChainId',
          select: 'chainId'
        }).lean()
      if (!projectInfo) {
        throw `Project is not found`
      }
      projectTempInfo = await ProjectTempModel.findOne({
        project: projectInfo._id
      }).populate({
        path: 'onChainId',
        select: 'chainId'
      }).lean()
      if (!projectTempInfo) {
        throw `Project temp is not found!`
      }
    }

    if (projectId && projectTempId) {
      projectTempInfo = await ProjectTempModel.findById(projectTempId)
        .populate({
          path: 'onChainId',
          select: 'chainId'
        }).lean()
      if (!projectTempInfo) {
        throw `Project temp is not found!`
      }
      projectInfo = await ProjectModel.findById(projectId)
        .populate({
          path: 'onChainId',
          select: 'chainId'
        }).lean()
      if (!projectInfo) {
        throw `Project is not found!.`
      }
      if (projectTempInfo.project.toString() !== projectInfo._id.toString()) {
        throw `Project is not found by project temp!`
      }
    }
    return {
      projectInfo,
      projectTempInfo
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const ownerGetPageSpeed = async (projectData, projectId) => {
  try {
    const website = projectData.projectInfo.contacts.find(contact => contact.socialType == SOCIALTYPE[2])
    if (!website) {
      throw `Website is not found`
    }

    const validUrl = await isValidUrl(website.url)
    if (!validUrl) {
      throw `Website is not valid url`
    }

    const pageSpeedResult = await PageSpeedModel.findOne({ project: projectId }).lean()
    if (!pageSpeedResult) {
      throw `Fetching data`
    }

    return pageSpeedResult
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export const ownerGetPageSpeedCategory = async (projectData, projectId) => {
  try {
    const website = projectData.projectInfo.contacts.find(contact => contact.socialType == SOCIALTYPE[2])
    if (!website) {
      throw `Website is not found`
    }

    const validUrl = await isValidUrl(website.url)
    if (!validUrl) {
      throw `Website is not valid url`
    }

    const pageSpeedResult = await PageSpeedModel.aggregate(
      [
        {
          $match: {
            project: ObjectId(projectId.toString())
          }
        },
        {
          $project: {
            "performance": `$lighthouseResult.categories.performance.score`,
            "accessibility": `$lighthouseResult.categories.accessibility.score`,
            "bestpractices": `$lighthouseResult.categories.best-practices.score`,
            "seo": `$lighthouseResult.categories.seo.score`,
            "pwa": `$lighthouseResult.categories.pwa.score`
          }
        }
      ])

    if (pageSpeedResult.length == 0) {
      throw `Fetching data`
    }
    return pageSpeedResult[0]
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export const ownerGetPageSpeedHeader = async (projectData, projectId) => {
  try {
    const website = projectData.projectInfo.contacts.find(contact => contact.socialType == SOCIALTYPE[2])
    if (!website) {
      throw `Website is not found`
    }

    const validUrl = await isValidUrl(website.url)
    if (!validUrl) {
      throw `Website is not valid url`
    }

    const pageSpeedResult = await PageSpeedModel.aggregate(
      [
        {
          $match: {
            project: ObjectId(projectId.toString())
          }
        },
        {
          $project: {
            "performance": `$lighthouseResult.categories.performance`,
            "accessibility": `$lighthouseResult.categories.accessibility`,
            "bestpractices": `$lighthouseResult.categories.best-practices`,
            "seo": `$lighthouseResult.categories.seo`,
            "pwa": `$lighthouseResult.categories.pwa`
          }
        }
      ])

    if (pageSpeedResult.length == 0) {
      throw `Fetching data`
    }
    return pageSpeedResult[0]
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const fetchGoogle = async () => {
  try {
    const agendaEnv = process.env.AGENDA || null
    if (agendaEnv == "1") {
      const allProject = await ProjectModel.find({
        active: true
      })
      for (let index = 0; index < allProject.length; index++) {
        const result = await getTotalSearchResult(allProject[index].name)
        await googleModel.findOneAndUpdate({ project: allProject[index]._id }, {
          totalResult: result,
          updatedAt: new Date()
        }, { upsert: true, setDefaultsOnInsert: true })
      }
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

export const fetchPageSpeedInsight = async () => {
  try {
    const agendaEnv = process.env.AGENDA || null
    if (agendaEnv == "1") {
      //find project with website
      const allProject = await ProjectModel.find({
        active: true,
        "contacts.socialType": SOCIALTYPE[2]
      })
      for (let index = 0; index < allProject.length; index++) {
        const websiteUrl = allProject[index].contacts.find(contact => contact.socialType == SOCIALTYPE[2])
        if (!websiteUrl) {
          continue
        }
        const validUrl = await isValidUrl(websiteUrl.url)
        if (!validUrl) {
          continue
        }
        const result = await getPageSpeedInsight(websiteUrl.url)
        if (!result) {
          continue
        }
        await pageSpeedInsightModel.findOneAndUpdate({ project: allProject[index]._id }, {
          captchaResult: result.captchaResult,
          kind: result.kind,
          web: result.id, //id from pagespeed api
          loadingExperience: result.loadingExperience,
          originLoadingExperience: result.originLoadingExperience,
          lighthouseResult: result.lighthouseResult,
          analysisUTCTimestamp: result.analysisUTCTimestamp,
          updatedAt: new Date()
        }, { upsert: true, setDefaultsOnInsert: true })
      }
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

export const summaryProjectMarketing = async () => {
  try {
    //find project with twitter
    const allProject = await ProjectModel.find({
      active: true,
      'contacts.socialType': SOCIALTYPE[0]
    })
    const agendaEnv = process.env.AGENDA || null
    if (agendaEnv == "1") {
      let totalFollower = 0
      let totalFollowing = 0
      let totalTweet = 0
      let totalListed = 0
      let totalRecentRelated = 0
      let totalAccount = 0

      let maxTotalFollower = 0
      let maxTotalFollowing = 0
      let maxTotalTweet = 0
      let maxTotalListed = 0
      let maxTotalRecentRelated = 0
      for (let index = 0; index < allProject.length; index++) {
        const twitterSocial = allProject[index].contacts.find(contact => contact.socialType == SOCIALTYPE[0])
        if (!twitterSocial) {
          continue
        }

        const twitterProject = await TwitterModel.findOne({ project: allProject[index]._id })
        if (!twitterProject) {
          continue
        }
        // Accumulate every variable for ranking
        totalAccount += 1
        totalFollower += twitterProject.totalFollower
        totalFollowing += twitterProject.totalFollowing
        totalTweet += twitterProject.totalTweet
        totalListed += twitterProject.totalListed
        totalRecentRelated += twitterProject.totalRecentRelated

        // find max of every variable for ranking
        maxTotalFollower = twitterProject.totalFollower > maxTotalFollower ? twitterProject.totalFollower : maxTotalFollower
        maxTotalFollowing = twitterProject.totalFollowing > maxTotalFollowing ? twitterProject.totalFollowing : maxTotalFollowing
        maxTotalTweet = twitterProject.totalTweet > maxTotalTweet ? twitterProject.totalTweet : maxTotalTweet
        maxTotalListed = twitterProject.totalListed > maxTotalListed ? twitterProject.totalListed : maxTotalListed
        maxTotalRecentRelated = twitterProject.totalRecentRelated > maxTotalRecentRelated ? twitterProject.totalRecentRelated : maxTotalRecentRelated
      }
      const avgTotalFollower = (totalFollower / totalAccount)
      const avgTotalFollowing = (totalFollowing / totalAccount)
      const avgTotalTweet = (totalTweet / totalAccount)
      const avgTotalListed = (totalListed / totalAccount)
      const avgTotalRecentRelated = (totalRecentRelated / totalAccount)

      //find ranking for every variable
      const followerPoints = await ranking(avgTotalFollower, maxTotalFollower, TOTAL_STEP)
      const followingPoints = await ranking(avgTotalFollowing, maxTotalFollowing, TOTAL_STEP)
      const tweetPoints = await ranking(avgTotalTweet, maxTotalTweet, TOTAL_STEP)
      const listedPoints = await ranking(avgTotalListed, maxTotalListed, TOTAL_STEP)
      const recentRelatedPoints = await ranking(avgTotalRecentRelated, maxTotalRecentRelated, TOTAL_STEP)

      const dateTime = new Date().getTime()
      const newMarketing: any = new MarketingModel({
        avgTotalFollower,
        avgTotalFollowing,
        avgTotalTweet,
        avgTotalListed,
        avgTotalRecentRelated,
        maxTotalFollower,
        maxTotalFollowing,
        maxTotalTweet,
        maxTotalListed,
        maxTotalRecentRelated,
        followerPoints,
        followingPoints,
        tweetPoints,
        listedPoints,
        recentRelatedPoints,
        totalAccount,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await newMarketing.save()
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

export const fetchTwitter = async () => {
  try {
    const allProject = await projectModel.find({
      active: true,
      'contacts.socialType': SOCIALTYPE[0]
    })
    const agendaEnv = process.env.AGENDA || null

    if (agendaEnv == "1") {
      for (let index = 0; index < allProject.length; index++) {
        const twitterSocial = allProject[index].contacts.find(contact => contact.socialType == SOCIALTYPE[0])
        if (!twitterSocial) {
          continue
        }
        //Call twitter's api and upsert detail
        const twitterUser = twitterSocial.url.replace("https://twitter.com/", "")
        const userResult = await getUserLookupApi(twitterUser)
        const relatedResult = await getTotalTweetRecentApi(twitterUser, FETCH_TYPE[1])
        await TwitterModel.findOneAndUpdate({ project: allProject[index]._id }, {
          totalFollower: userResult.totalFollower,
          totalFollowing: userResult.totalFollowing,
          totalTweet: userResult.totalTweet,
          totalListed: userResult.totalListed,
          totalRecentRelated: relatedResult.totalRecentRelated,
          updatedAt: new Date(),
        }, { upsert: true, setDefaultsOnInsert: true })

        const recentRelated = relatedResult.recentRelated
        let twitterPerDate = {}
        let perHourBulk = TwitterPerHourModel.collection.initializeUnorderedBulkOp()

        //Check split Hour
        let isSplitHour = false
        if (recentRelated.length > 2) {
          const startDate = new Date(recentRelated[0].start)
          const endDate = new Date(recentRelated[recentRelated.length - 1].start)
          if (startDate.getDay() == endDate.getDay() && endDate.getHours() == endDate.getHours()) {
            isSplitHour = true
          }
        }
        for (let recentIndex = 0; recentIndex < recentRelated.length; recentIndex++) {

          //Accumulating tweet_count in date
          const midNightTime = (new Date(recentRelated[recentIndex].start)).setUTCHours(0, 0, 0, 0)
          const nextMidNightTime = (new Date(recentRelated[recentIndex].start)).setUTCHours(24, 0, 0, 0)
          if (twitterPerDate[midNightTime] !== undefined) {
            twitterPerDate[midNightTime].tweet_count += recentRelated[recentIndex].tweet_count
          } else {
            twitterPerDate[midNightTime] = {
              tweet_count: recentRelated[recentIndex].tweet_count,
              startDate: new Date(midNightTime),
              endDate: new Date(nextMidNightTime)
            }
          }

          const date = (new Date(recentRelated[recentIndex].start))
          const getDay = date.getDay()
          const getHour = date.getHours()

          //If hour is split then ignore part of hour in previous 7 day ago.
          if (isSplitHour && recentIndex == 0) {
            continue
          } else {
            perHourBulk.find({
              project: allProject[index]._id,
              daysOfWeek: DAYS_OF_WEEK[getDay],
              hours: getHour
            })
              .upsert()
              .updateOne(
                {
                  $setOnInsert: { createdAt: new Date() },
                  $set: {
                    tweet_count: recentRelated[recentIndex].tweet_count,
                    updatedAt: new Date(),
                  }
                }
              );
          }
        }
        if (perHourBulk.length > 0) {
          await perHourBulk.execute()
        }

        //Update twitter's detail per day.
        let perDayBulk = TwitterPerDayModel.collection.initializeUnorderedBulkOp()
        if (isSplitHour && Object.keys(twitterPerDate).length > 0) {
          //prevent replace last 7 day ago with zero
          delete twitterPerDate[Object.keys(twitterPerDate)[0]]
        }
        for (const dateKey in twitterPerDate) {
          perDayBulk.find({
            project: allProject[index]._id,
            startDate: twitterPerDate[dateKey].startDate,
            endDate: twitterPerDate[dateKey].endDate
          })
            .upsert()
            .updateOne(
              {
                $setOnInsert: { createdAt: new Date() },
                $set: {
                  tweet_count: twitterPerDate[dateKey].tweet_count,
                  updatedAt: new Date(),
                }
              }
            );
        }
        if (perDayBulk.length > 0) {
          await perDayBulk.execute()
        }
      }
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
