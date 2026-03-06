import ProjectTempModel from "../models/projectTemp"
import ProjectModel from "../models/project"
import ProfileModel from "../models/profile"
import MarketingModel from "../models/marketing"
import TwitterModel from "../models/twitter"
import TwitterPerHourModel from "../models/twitterPerHour"
import scoreSystemModel from "../models/scoreSystem"
import voteAvgProjectModel from "../models/voteAvgProject"
import GoogleModel from "../models/google"
import OfficialModel from "../models/official"
import PageSpeedModel from "../models/pageSpeedInsight"
import ProductModel from "../models/product"
import transactionTokenModel from "../models/transactionToken"
import TwitterPerDay from "../models/twitterPerDay"
import { checkPackageCanView } from "../helpers/package"
import ProjectRanking from "../models/projectRanking"
import { MAX_POINT } from "../consts/analysis"
import { IProjectRanking } from "../types/analysis"
import { queryRankingCountAndMax, queryRanking } from "../utils/analysis"

import {
  TOTAL_STEP as MAXPOINT,
  daysOfWeek,
  totalHour,
  MAXPERCENT
} from "../consts/analysis"
import { ONCHAIN } from "../consts/tokenHolder"
import {
  SOCIALTYPE,
  VOTEAVGPROJECT_CONFIG
} from "../consts/project"
import {
  IMarketing,
  IOwnerAnalysis,
  ITransactionOwnerList,
  IOwnerAvgScore
} from "../types/analysis"
import {
  checkPackageCanBeDone,
  checkPackagePermissions
} from "../helpers/package"
import {
  checkProjectAndProjectTemp,
  getPoint,
  ownerGetPageSpeed,
  ownerGetPageSpeedCategory,
  ownerGetPageSpeedHeader
} from "../helpers/analysis"
import {
  showAsPassed,
  classifyPerformanceAudit,
  getWastedMs,
  auditCategory,
  calculateRating
} from "../helpers/product"
import {
  getTokenHolderApi
} from "../helpers/tokenHolder"
import {
  setHeatmapAnalysis,
  setListActiveAnalysis,
  setMentionedDayAnalysis,
  setAvgScore
} from "../utils/analysis"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const marketingAnalysis = async (data: IMarketing) => {
  try {
    const projectData = await ProjectModel.findOne({ _id: data.projectId })
    if (!projectData) {
      throw `Project is not found`
    }

    const twitterSocial = projectData.contacts.find(contact => contact.socialType == SOCIALTYPE[0])
    if (!twitterSocial) {
      throw `Twitter is not found`
    }

    const twitterResult = await TwitterModel.findOne({ project: data.projectId })
    if (!twitterResult) {
      throw `Fetching data`
    }

    return {
      data: {
        totalFollower: twitterResult.totalFollower,
        totalFollowing: twitterResult.totalFollowing,
        totalTweet: twitterResult.totalTweet,
        totalListed: twitterResult.totalListed,
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerMarketingAnalysis = async (data: IOwnerAnalysis) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const twitterSocial = projectData.projectInfo.contacts.find(contact => contact.socialType == SOCIALTYPE[0])
    if (!twitterSocial) {
      throw `Twitter is not found`
    }

    const twitterResult = await TwitterModel.findOne({ project: projectData.projectInfo._id }).lean()
    if (!twitterResult) {
      throw `Fetching data`
    }

    const summaryMarketing = await MarketingModel.find().sort({ createdAt: -1 }).limit(1)
    if (summaryMarketing.length == 0) {
      throw `Waiting for summarization.`
    }
    const followerPoint = await getPoint(summaryMarketing[0].followerPoints, twitterResult.totalFollower)
    const followingPoint = await getPoint(summaryMarketing[0].followingPoints, twitterResult.totalFollowing)
    const tweetPoint = await getPoint(summaryMarketing[0].tweetPoints, twitterResult.totalTweet)
    const listedPoint = await getPoint(summaryMarketing[0].listedPoints, twitterResult.totalListed)
    const recentRelatedPoint = await getPoint(summaryMarketing[0].recentRelatedPoints, twitterResult.totalRecentRelated)

    return {
      data: {
        totalFollower: twitterResult.totalFollower,
        totalFollowing: twitterResult.totalFollowing,
        totalTweet: twitterResult.totalTweet,
        totalListed: twitterResult.totalListed,
        totalRecentRelated: twitterResult.totalRecentRelated,
        avgTotalFollower: summaryMarketing[0].avgTotalFollower,
        avgTotalFollowing: summaryMarketing[0].avgTotalFollowing,
        avgTotalTweet: summaryMarketing[0].avgTotalTweet,
        avgTotalListed: summaryMarketing[0].avgTotalListed,
        avgTotalRecentRelated: summaryMarketing[0].avgTotalRecentRelated,
        followerPoint,
        followingPoint,
        tweetPoint,
        listedPoint,
        recentRelatedPoint,
        maxPoint: MAXPOINT
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerHeatmapAnalysis = async (data: IOwnerAnalysis) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const twitterSocial = projectData.projectInfo.contacts.find(contact => contact.socialType == SOCIALTYPE[0])
    if (!twitterSocial) {
      return { data: [] }
    }

    const twitterResult = await TwitterPerHourModel.find({ project: projectData.projectInfo._id })
      .select({
        daysOfWeek: 1,
        hours: 1,
        tweet_count: 1,
      }).lean()
    if (!twitterResult.length) {
      return { data: [] }
    }

    let heatmapArray = []
    for (let j = 0; j < totalHour; j++) {
      let hourFromResult = twitterResult.filter(twitter => twitter.hours == j)
      let hourArr = []
      for (let i = 0; i < daysOfWeek.length; i++) {
        const dayFromResult = hourFromResult.find(days => days.daysOfWeek == daysOfWeek[i])
        if (dayFromResult) {
          hourArr.push(dayFromResult.tweet_count)
        }
      }
      heatmapArray.push(hourArr)
    }

    return {
      data: heatmapArray
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerScoreSystem = async (data: IOwnerAnalysis) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `You don't have Profile!`
    }

    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id.toString())
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const scoreSystemData = await scoreSystemModel.findOne({ projectTemp: projectData.projectTempInfo._id })
      .select({
        //paper
        paper_tokenomis: 1,
        paper_introduction: 1,
        paper_team: 1,
        paper_roadmap: 1,
        //roadmap
        roadmap_period: 1,
        roadmap_detail: 1,
        roadmap_suitability: 1,
      })
    if (!scoreSystemData) {
      throw `scoreSystem  is not found`
    }

    return {
      data: scoreSystemData
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const officialAnalysis = async (data: IMarketing) => {
  try {
    const projectData = await ProjectModel.findOne({ _id: data.projectId })
    if (!projectData) {
      throw `Project is not found`
    }

    const googleResult = await GoogleModel.findOne({ project: data.projectId })
    if (!googleResult) {
      throw `Fetching data`
    }

    return {
      data: {
        totalResult: googleResult.totalResult,
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerOfficialAnalysis = async (data: IOwnerAnalysis) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const googleResult = await GoogleModel.findOne({ project: projectData.projectInfo._id })
    if (!googleResult) {
      throw `Fetching data`
    }

    const summaryOfficial = await OfficialModel.find().sort({ createdAt: -1 }).limit(1)
    if (summaryOfficial.length == 0) {
      throw `Waiting for summarization.`
    }

    const totalResult = googleResult.totalResult
    const totalPoint = await getPoint(summaryOfficial[0].points, totalResult)
    return {
      data: {
        totalResult,
        avgTotalResult: summaryOfficial[0].avgTotalResult,
        point: totalPoint,
        maxPoint: MAXPOINT
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerListTransactionTokenForDownload = async (data: ITransactionOwnerList) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile not found!`
    }

    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const chainId = ONCHAIN[projectData.projectInfo.onChain]
    if (!chainId) {
      throw `Chain is not found`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id.toString())
    if (statusPackageCanBeDone.isDownload == false) {
      throw `You don't have permission to download!`
    }

    const dateNow = new Date().setHours(0, 0, 0, 0)
    const endDate = (new Date(dateNow).getTime()) + (24 * 60 * 60 * 1000)
    const startDate = endDate - ((+data.day + 1) * 24 * 60 * 60 * 1000)
    const result = await transactionTokenModel.aggregate([
      {
        "$addFields": {
          "date": {
            "$dateFromString": { "dateString": "$datetime", "format": "%Y-%m-%d" }
          }
        }
      },
      {
        "$match": {
          "date": {
            "$gte": new Date(+startDate)
          },
          "chainId": chainId.toString(),
          "token": projectData.projectInfo.addressToken
        }
      }, {
        "$sort": {
          "date": -1
        }
      }, {
        "$project": {
          "countTransaction": "$countTransaction",
          "datetime": "$datetime",
          "project": "$project",
        }
      }
    ])

    if (result.length < 1) {
      throw `Data not found!`
    }
    return await setListActiveAnalysis(result)
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerHeatmapAnalysisForDownload = async (data: IOwnerAnalysis) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile not found!`
    }

    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id.toString())
    if (statusPackageCanBeDone.isDownload == false) {
      throw `You don't have permission to download!`
    }

    const twitterResult = await TwitterPerHourModel.find({ project: projectData.projectInfo._id })
      .select({
        daysOfWeek: 1,
        hours: 1,
        tweet_count: 1,
      })
    if (!twitterResult) {
      throw `Twitter is not found`
    }
    if (twitterResult.length < 1) {
      throw `Data not found!`
    }
    return await setHeatmapAnalysis(twitterResult)
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerMentionedDayAnalysisForDownload = async (data: IOwnerAnalysis) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile not found!`
    }

    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id.toString())
    if (statusPackageCanBeDone.isDownload == false) {
      throw `You don't have permission to download!`
    }

    const twitterPerDayInfo = await TwitterPerDay.find({ project: projectData.projectInfo._id })
      .select({
        startDate: 1,
        tweet_count: 1,
      })
    if (!twitterPerDayInfo) {
      throw `Twitter per day is not found!`
    }

    if (twitterPerDayInfo.length < 1) {
      throw `Data not found!`
    }
    return await setMentionedDayAnalysis(twitterPerDayInfo)
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listTokenHolderForDownload = async (data: IOwnerAnalysis) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile not found!`
    }
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const chainId = ONCHAIN[projectData.projectInfo.onChain]
    if (!chainId) {
      throw `Chain is not found`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id.toString())
    if (statusPackageCanBeDone.isDownload == false) {
      throw `You don't have permission to view!`
    }

    const result = await getTokenHolderApi(chainId, projectData.projectInfo.addressToken, 0, 1000)
    if (result.holders.length < 1) {
      throw `Data not found!`
    }
    return result.holders
  } catch (error: any) {

    throw error.message ? error.message : error
  }
}

const productAnalysis = async (data: IMarketing) => {
  try {
    const projectData = await ProjectModel.findOne({ _id: data.projectId })
    if (!projectData) {
      throw `Project is not found`
    }

    const website = projectData.contacts.find(contact => contact.socialType == SOCIALTYPE[2])
    if (!website) {
      throw `Website is not found`
    }

    const pageSpeedResult = await PageSpeedModel.aggregate(
      [
        {
          $match: {
            project: ObjectId(data.projectId.toString())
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
    const categories = pageSpeedResult[0]
    return {
      data: {
        performance: Math.floor(categories.performance * 100),
        accessibility: Math.floor(categories.accessibility * 100),
        bestpractices: Math.floor(categories.bestpractices * 100),
        seo: Math.floor(categories.seo * 100),
        pwa: Math.floor(categories.pwa * 100)
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const ownerProductAnalysis = async (data: IMarketing) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const categories = await ownerGetPageSpeedCategory(projectData, projectData.projectInfo._id)

    const productResult = await ProductModel.find().sort({ createdAt: -1 }).limit(1)
    if (productResult.length == 0) {
      throw `Waiting for summarization.`
    }

    const performance = categories.performance
    const accessibility = categories.accessibility
    const bestpractices = categories.bestpractices
    const seo = categories.seo
    const pwa = categories.pwa

    return {
      data: {
        performance: Math.round(performance * 100),
        accessibility: Math.round(accessibility * 100),
        bestpractices: Math.round(bestpractices * 100),
        seo: Math.round(seo * 100),
        pwa: Math.round(pwa * 100),
        avgPerformance: productResult[0].avgPerformance * 100,
        avgAccessibility: productResult[0].avgAccessibility * 100,
        avgBestpractices: productResult[0].avgBestpractices * 100,
        avgSeo: productResult[0].avgSeo * 100,
        avgPwa: productResult[0].avgPwa * 100,
        performancePoint: await getPoint(productResult[0].performancePoints, performance),
        accessibilityPoint: await getPoint(productResult[0].accessibilityPoints, accessibility),
        bestpracticesPoint: await getPoint(productResult[0].bestpracticesPoints, bestpractices),
        seoPoint: await getPoint(productResult[0].seoPoints, seo),
        pwaPoint: await getPoint(productResult[0].pwaPoints, pwa),
        maxPoint: MAXPOINT
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerPerformanceAnalysis = async (data: IMarketing) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const pageSpeedResult = await ownerGetPageSpeed(projectData, projectData.projectInfo._id)

    //get Opportunities diagnosis and passAudit from related AuditRef
    const auditRefs = pageSpeedResult.lighthouseResult.categories.performance.auditRefs
    let opportunities = []
    let diagnosis = []
    let passAudit = []
    for (let i = 0; i < auditRefs.length; i++) {
      const audit = pageSpeedResult.lighthouseResult.audits[auditRefs[i].id]
      const classify = await classifyPerformanceAudit(auditRefs[i].group, audit)
      const showPass = await showAsPassed(audit)
      if (classify == "load-opportunity" && !showPass) {
        opportunities.push(audit)
      } else if (classify == "diagnostic" && !showPass) {
        diagnosis.push(audit)
      } else if (classify && showPass) {
        passAudit.push(audit)
      }
    }

    //order by asc wastedMs
    opportunities.sort((auditA, auditB) => getWastedMs(auditB) - getWastedMs(auditA))
    diagnosis.sort((a, b) => {
      const scoreA = a.scoreDisplayMode === 'informative' ? 100 : Number(a.score);
      const scoreB = b.scoreDisplayMode === 'informative' ? 100 : Number(b.score);
      return scoreA - scoreB;
    })
    const lighthouseResult = pageSpeedResult.lighthouseResult
    const thumbnailAudit = lighthouseResult.audits['screenshot-thumbnails'] || null
    const firstContentFulPaint = lighthouseResult.audits['first-contentful-paint']
    const timeToActive = lighthouseResult.audits['interactive']
    const speedIndex = lighthouseResult.audits['speed-index']
    const totalBlockingTime = lighthouseResult.audits['total-blocking-time']
    const largestContentFulPaint = lighthouseResult.audits['largest-contentful-paint']
    const cumulativeLayoutShift = lighthouseResult.audits['cumulative-layout-shift']
    const performance = lighthouseResult.categories["performance"]
    const finalScreenshot = lighthouseResult.audits["final-screenshot"].details
    return {
      data: {
        performance: {
          score: Math.round(performance.score * 100),
          label: await calculateRating(performance.score, performance.scoreDisplayMode),
          title: performance.title,
          description: lighthouseResult.i18n.rendererFormattedStrings.varianceDisclaimer
        },
        finalScreenshot,
        performanceAudit: {
          firstContentFulPaint: {
            ...firstContentFulPaint,
            label: await calculateRating(firstContentFulPaint.score, firstContentFulPaint.scoreDisplayMode)
          },
          timeToActive: {
            ...timeToActive,
            label: await calculateRating(timeToActive.score, timeToActive.scoreDisplayMode)
          },
          speedIndex: {
            ...speedIndex,
            label: await calculateRating(speedIndex.score, speedIndex.scoreDisplayMode)
          },
          totalBlockingTime: {
            ...totalBlockingTime,
            label: await calculateRating(totalBlockingTime.score, totalBlockingTime.scoreDisplayMode)
          },
          largestContentFulPaint: {
            ...largestContentFulPaint,
            label: await calculateRating(largestContentFulPaint.score, largestContentFulPaint.scoreDisplayMode)
          },
          cumulativeLayoutShift: {
            ...cumulativeLayoutShift,
            label: await calculateRating(cumulativeLayoutShift.score, cumulativeLayoutShift.scoreDisplayMode)
          },

        },
        thumbnailAudit,
        opportunities,
        diagnosis,
        passed: passAudit
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerAccessAnalysis = async (data: IMarketing) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const pageSpeedResult = await ownerGetPageSpeed(projectData, projectData.projectInfo._id)

    const auditRefs = pageSpeedResult.lighthouseResult.categories.accessibility.auditRefs
    const audits = pageSpeedResult.lighthouseResult.audits
    const accessibility = pageSpeedResult.lighthouseResult.categories.accessibility
    const auditCate = await auditCategory(audits, auditRefs)
    return {
      data: {
        ...auditCate,
        accessibility: {
          score: Math.round(accessibility.score * 100),
          label: await calculateRating(accessibility.score, accessibility.scoreDisplayMode),
          title: accessibility.title,
          description: accessibility.description,
          manualDescription: accessibility.manualDescription
        }
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerBestPracticesAnalysis = async (data: IMarketing) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const pageSpeedResult = await ownerGetPageSpeed(projectData, projectData.projectInfo._id)

    const auditRefs = pageSpeedResult.lighthouseResult.categories['best-practices'].auditRefs
    const audits = pageSpeedResult.lighthouseResult.audits
    const auditCate = await auditCategory(audits, auditRefs)
    const bestpractices = pageSpeedResult.lighthouseResult.categories['best-practices']
    return {
      data: {
        ...auditCate,
        bestpractices: {
          score: Math.round(bestpractices.score * 100),
          label: await calculateRating(bestpractices.score, bestpractices.scoreDisplayMode),
          title: bestpractices.title,
          description: bestpractices.description,
          manualDescription: bestpractices.manualDescription
        }
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerSeoAnalysis = async (data: IMarketing) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const pageSpeedResult = await ownerGetPageSpeed(projectData, projectData.projectInfo._id)

    const auditRefs = pageSpeedResult.lighthouseResult.categories['seo'].auditRefs
    const audits = pageSpeedResult.lighthouseResult.audits
    const auditCate = await auditCategory(audits, auditRefs)
    const seo = pageSpeedResult.lighthouseResult.categories.seo
    return {
      data: {
        ...auditCate,
        seoScore: {
          score: Math.round(seo.score * 100),
          label: await calculateRating(seo.score, seo.scoreDisplayMode),
          title: seo.title,
          description: seo.description,
          manualDescription: seo.manualDescription
        }
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const checkPermissions = async (data: IMarketing) => {
  try {

    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    // Check projectTempId or projectId request data are sent
    if (!data.projectTempId && !data.projectId) {
      throw `projectId or projectTempId is required`
    } else if (
      (data.projectTempId && !objectIdRegex.test(data.projectTempId.toString())) ||
      (data.projectId && !objectIdRegex.test(data.projectId.toString()))
    ) {
      throw `projectTempId and projectId must be valid ObjectId`
    }

    // Find Profile and Project data in DB
    const profileData = await ProfileModel.findOne({ address: data.address })
    const projectData = data.projectId ? await ProjectModel.findOne({ _id: data.projectId, profile: profileData._id }) :
      await ProjectTempModel.findOne({ _id: data.projectTempId, profile: profileData._id })

    if (!projectData) {
      throw `Project is not found`
    }

    // Check permissions in package purchase
    const statusPackageCanBeDone: any = data.projectId ? await checkPackagePermissions(data.projectId.toString()) : await checkPackagePermissions(projectData.project)

    return {
      data: statusPackageCanBeDone
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerVoting = async (data: IOwnerAvgScore) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `You don't have Profile!`
    }

    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id.toString())
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const sort = data.sort ? JSON.parse('{"' + data.sort + '":1}') : { createdAt: 1 }
    let page = 0
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    let type = data.type ? data.type : { $ne: null }
    const limit = data.limit ? data.limit : VOTEAVGPROJECT_CONFIG.PAGE_LIMIT
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const totalAvgScoreData = await voteAvgProjectModel.aggregate(
      [
        {
          $match: {
            project: ObjectId(projectData.projectInfo._id)
          }
        },
        {
          "$lookup":
          {
            "from": "votingcontests",
            "localField": "votingContest",
            "foreignField": "_id",
            "as": "votingContest"
          }
        }, {
          "$unwind": "$votingContest"
        },
        {
          $match: {
            'votingContest.type': type
          }
        }, {
          $count: "total"
        }
      ])
    const count = totalAvgScoreData.length > 0 ? totalAvgScoreData[0].total : 0
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    const avgScoreData = await voteAvgProjectModel.aggregate(
      [
        {
          $match: {
            project: ObjectId(projectData.projectInfo._id)
          }
        },
        {
          "$lookup":
          {
            "from": "votingcontests",
            "localField": "votingContest",
            "foreignField": "_id",
            "as": "votingContest"
          }
        }, {
          "$unwind": "$votingContest"
        },
        {
          $match: {
            'votingContest.type': type
          }
        }
      ])
      .sort(sort)
      .skip(skip)
      .limit(limit)

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: avgScoreData.length > 0 ? await setAvgScore(avgScoreData) : [],
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerMarketingAnalysisDownload = async (data: IOwnerAnalysis) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isDownload == false) {
      throw `You don't have permission to view!`
    }

    const twitterSocial = projectData.projectInfo.contacts.find(contact => contact.socialType == SOCIALTYPE[0])
    if (!twitterSocial) {
      throw `Twitter is not found`
    }

    const twitterResult = await TwitterModel.findOne({ project: projectData.projectInfo._id }).lean()
    if (!twitterResult) {
      throw `Fetching data`
    }

    const summaryMarketing = await MarketingModel.find().sort({ createdAt: -1 }).limit(1)
    if (summaryMarketing.length == 0) {
      throw `Waiting for summarization.`
    }
    const followerPoint = await getPoint(summaryMarketing[0].followerPoints, twitterResult.totalFollower)
    const followingPoint = await getPoint(summaryMarketing[0].followingPoints, twitterResult.totalFollowing)
    const tweetPoint = await getPoint(summaryMarketing[0].tweetPoints, twitterResult.totalTweet)
    const listedPoint = await getPoint(summaryMarketing[0].listedPoints, twitterResult.totalListed)
    const recentRelatedPoint = await getPoint(summaryMarketing[0].recentRelatedPoints, twitterResult.totalRecentRelated)

    return {
      data: [{
        totalFollower: twitterResult.totalFollower,
        totalFollowing: twitterResult.totalFollowing,
        totalTweet: twitterResult.totalTweet,
        totalListed: twitterResult.totalListed,
        totalRecentRelated: twitterResult.totalRecentRelated,
        avgTotalFollower: summaryMarketing[0].avgTotalFollower,
        avgTotalFollowing: summaryMarketing[0].avgTotalFollowing,
        avgTotalTweet: summaryMarketing[0].avgTotalTweet,
        avgTotalListed: summaryMarketing[0].avgTotalListed,
        avgTotalRecentRelated: summaryMarketing[0].avgTotalRecentRelated,
        followerPoint,
        followingPoint,
        tweetPoint,
        listedPoint,
        recentRelatedPoint,
        maxPoint: MAXPOINT
      }]
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerOfficialAnalysisDownload = async (data: IOwnerAnalysis) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isDownload == false) {
      throw `You don't have permission to view!`
    }

    const googleResult = await GoogleModel.findOne({ project: projectData.projectInfo._id })
    if (!googleResult) {
      throw `Fetching data`
    }

    const summaryOfficial = await OfficialModel.find().sort({ createdAt: -1 }).limit(1)
    if (summaryOfficial.length == 0) {
      throw `Waiting for summarization.`
    }

    const totalResult = googleResult.totalResult
    const totalPoint = await getPoint(summaryOfficial[0].points, totalResult)
    return {
      data: [{
        totalResult,
        avgTotalResult: summaryOfficial[0].avgTotalResult,
        point: totalPoint,
        maxPoint: MAXPOINT
      }]
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerScoreSystemDownload = async (data: IOwnerAnalysis) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `You don't have Profile!`
    }

    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id.toString())
    if (statusPackageCanBeDone.isDownload == false) {
      throw `You don't have permission to view!`
    }

    const scoreSystemData = await scoreSystemModel.findOne({ projectTemp: projectData.projectTempInfo._id })
      .select({
        //paper
        paper_tokenomis: 1,
        paper_introduction: 1,
        paper_team: 1,
        paper_roadmap: 1,
        //roadmap
        roadmap_period: 1,
        roadmap_detail: 1,
        roadmap_suitability: 1,
      })
    if (!scoreSystemData) {
      throw `scoreSystem  is not found`
    }

    const returnData = [{
      paper_tokenomis: scoreSystemData.paper_tokenomis,
      paper_introduction: scoreSystemData.paper_introduction,
      paper_team: scoreSystemData.paper_team,
      paper_roadmap: scoreSystemData.paper_roadmap,
      roadmap_period: scoreSystemData.roadmap_period,
      roadmap_detail: scoreSystemData.roadmap_detail,
      roadmap_suitability: scoreSystemData.roadmap_suitability
    }]
    return {
      data: returnData
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerProductLightHouseAnalysis = async (data: IMarketing) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const pageSpeedResult = await ownerGetPageSpeed(projectData, projectData.projectInfo._id)

    const lighthouseResult = pageSpeedResult.lighthouseResult
    return {
      data: lighthouseResult
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerProductHeaderAnalysis = async (data: IMarketing) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const projectData = await checkProjectAndProjectTemp(data)
    if (profileData._id.toString() != projectData.projectInfo.profile.toString()) {
      throw `This address is not the owner of this project.`
    }

    const statusPackageCanBeDone: any = await checkPackageCanBeDone(projectData.projectInfo._id)
    if (statusPackageCanBeDone.isViewChart == false) {
      throw `You don't have permission to view!`
    }

    const pageSpeedResult = await ownerGetPageSpeedHeader(projectData, projectData.projectInfo._id)

    const performance = pageSpeedResult.performance
    const accessibility = pageSpeedResult.accessibility
    const bestpractices = pageSpeedResult.bestpractices
    const seo = pageSpeedResult.seo
    return {
      data: {
        performance: {
          score: Math.round(performance.score * 100),
          label: await calculateRating(performance.score, performance.scoreDisplayMode),
          title: performance.title
        },
        accessibility: {
          score: Math.round(accessibility.score * 100),
          label: await calculateRating(accessibility.score, accessibility.scoreDisplayMode),
          title: accessibility.title
        },
        bestpractices: {
          score: Math.round(bestpractices.score * 100),
          label: await calculateRating(bestpractices.score, bestpractices.scoreDisplayMode),
          title: bestpractices.title,
          description: bestpractices.description
        },
        seo: {
          score: Math.round(seo.score * 100),
          label: await calculateRating(seo.score, seo.scoreDisplayMode),
          title: seo.title,
          description: seo.description
        },
        maxPercent: MAXPERCENT
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerProjectRanking = async (data: IProjectRanking) => {
  try {
    //find profile
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()

    // check permission to view.
    let canView = await checkPackageCanView(profileData._id)
    if (!canView.isViewChart) {
      throw `You don't have permission to view!`
    }

    let page = 0
    let sort = { totalPoint: -1 }
    let limit = 10
    if (
      data &&
      data.sort
    ) {
      sort = JSON.parse('{"' + data.sort + '":-1}')
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }
    if (
      data &&
      data.limit
    ) {
      limit = data.limit
    }

    // set reportDate to midnight
    let reportDate = new Date(data.reportDate).setHours(0, 0, 0, 0)

    //get totalProject and max point
    const totalProject = await ProjectRanking.aggregate(queryRankingCountAndMax({ reportDate }))
    const count = totalProject.length ? totalProject[0].count : 0
    const maxPointInRank = totalProject.length ? totalProject[0].max : 0
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    if (count < skip) {
      return {
        maxPoint: MAX_POINT,
        count: count,
        maxPointInRank,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    // get report with date less than reportDate
    const projectInPlatform = await ProjectRanking.aggregate(queryRanking({
      reportDate,
      sort,
      skip,
      limit
    }))

    return {
      maxPoint: MAX_POINT,
      count: count,
      maxPointInRank,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: projectInPlatform,
    }


  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  marketingAnalysis,
  ownerMarketingAnalysis,
  ownerHeatmapAnalysis,
  ownerScoreSystem,
  officialAnalysis,
  ownerOfficialAnalysis,
  productAnalysis,
  ownerProductAnalysis,
  ownerPerformanceAnalysis,
  ownerListTransactionTokenForDownload,
  ownerHeatmapAnalysisForDownload,
  ownerMentionedDayAnalysisForDownload,
  listTokenHolderForDownload,
  ownerAccessAnalysis,
  ownerBestPracticesAnalysis,
  ownerSeoAnalysis,
  checkPermissions,
  ownerVoting,
  ownerMarketingAnalysisDownload,
  ownerOfficialAnalysisDownload,
  ownerScoreSystemDownload,
  ownerProductLightHouseAnalysis,
  ownerProductHeaderAnalysis,
  ownerProjectRanking
}