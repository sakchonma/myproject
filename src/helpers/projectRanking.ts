
import MarketingModel from "../models/marketing"
import TwitterModel from "../models/twitter"
import GoogleModel from "../models/google"
import OfficialModel from "../models/official"
import ProductModel from "../models/product"
import ProjectModel from "../models/project"
import VoteAvgProject from "../models/voteAvgProject"
import ProjectRankingModel from "../models/projectRanking"

import {
  TOTAL_STEP as MAXPOINT,
} from "../consts/analysis"
import {
  SOCIALTYPE,
} from "../consts/project"
import {
  getPoint,
  ownerGetPageSpeedCategory,
} from "../helpers/analysis"

const getTwitterAnalysis = async (projectData) => {
  let totalPoint = 0
  try {
    const twitterSocial = projectData.contacts.find(contact => contact.socialType == SOCIALTYPE[0])
    if (!twitterSocial) {
      throw `Twitter is not found`
    }

    const twitterResult = await TwitterModel.findOne({ project: projectData._id }).lean()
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
    totalPoint = (followerPoint + followingPoint + tweetPoint + listedPoint + recentRelatedPoint) / 5
    return totalPoint
  }
  catch (error: any) {
    return totalPoint
  }
}
const getVoteProjectAnalytics = async (projectData) => {
  let totalPoint = 0
  try {
    // Find VoteAvg by projectId and check if no VoteAvg thow message
    const voteAvgProjectData = await VoteAvgProject.findOne({
      project: projectData._id
    })
    if (!voteAvgProjectData) {
      throw `Vote AVG project is not found`
    }

    totalPoint = (voteAvgProjectData.pointDevAdvisor + voteAvgProjectData.pointMarketing + voteAvgProjectData.pointPaper + voteAvgProjectData.pointProdWeb + voteAvgProjectData.pointRoadmap + voteAvgProjectData.pointSocial + voteAvgProjectData.pointTokenAnalyze + voteAvgProjectData.pointUserVolume) / 8

    return totalPoint
  } catch (error: any) {
    return totalPoint
  }
}
const getGoogleKeywordResult = async (projectData) => {
  let totalPoint = 0
  try {
    const googleResult = await GoogleModel.findOne({ project: projectData._id })
    if (!googleResult) {
      throw `Fetching data`
    }

    const summaryOfficial = await OfficialModel.find().sort({ createdAt: -1 }).limit(1)
    if (summaryOfficial.length == 0) {
      throw `Waiting for summarization.`
    }

    const totalResult = googleResult.totalResult
    totalPoint = await getPoint(summaryOfficial[0].points, totalResult)

    return totalPoint
  } catch (error: any) {
    return totalPoint
  }
}
const getWebsiteAnalysis = async (projectData) => {
  let totalPoint = 0
  try {
    const categories = await ownerGetPageSpeedCategory({ projectInfo: projectData }, projectData._id)
    const productResult = await ProductModel.find().sort({ createdAt: -1 }).limit(1)
    if (productResult.length == 0) {
      throw `Waiting for summarization.`
    }
    const performance = categories.performance
    const accessibility = categories.accessibility
    const bestpractices = categories.bestpractices
    const seo = categories.seo
    const pwa = categories.pwa


    const performancePoint = await getPoint(productResult[0].performancePoints, performance)
    const accessibilityPoint = await getPoint(productResult[0].accessibilityPoints, accessibility)
    const bestpracticesPoint = await getPoint(productResult[0].bestpracticesPoints, bestpractices)
    const seoPoint = await getPoint(productResult[0].seoPoints, seo)
    const pwaPoint = await getPoint(productResult[0].pwaPoints, pwa)
    const maxPoint = MAXPOINT

    totalPoint = (performancePoint + accessibilityPoint + bestpracticesPoint + seoPoint + pwaPoint) / 5

    return totalPoint
  } catch (error: any) {
    return totalPoint
  }
}
const jobCalculateProjectRanking = async () => {
  try {
    const agendaEnv = process.env.AGENDA || null
    // Check if the agenda from ENV is equal to one or not.
    if (agendaEnv == "1") {
      // Find all active project
      const allProject = await ProjectModel.find({
        active: true
      }).lean()
      for (let i = 0; i < allProject.length; i++) {
        const googleKeywordPoint = await getGoogleKeywordResult(allProject[i])
        const websitePoint = await getWebsiteAnalysis(allProject[i])
        const twitterPoint = await getTwitterAnalysis(allProject[i])
        const votePoint = await getVoteProjectAnalytics(allProject[i])
        const totalPoint = websitePoint + twitterPoint + googleKeywordPoint + votePoint
        const reportDate = new Date().setHours(0, 0, 0, 0)
        const projectRanking = await ProjectRankingModel.findOneAndUpdate({
          project: allProject[i]._id,
          reportDate
        }, {
          reportDate,
          project: allProject[i]._id,
          product: +websitePoint.toFixed(2),
          marketing: +twitterPoint.toFixed(2),
          official: +googleKeywordPoint.toFixed(2),
          vote: +votePoint.toFixed(2),
          totalPoint: +totalPoint.toFixed(2),
          updatedAt: new Date()
        }, { upsert: true, setDefaultsOnInsert: true }
        )
      }
    }
    return true
  } catch (error) {
    return false
  }
}

export {
  jobCalculateProjectRanking,
  getTwitterAnalysis,
  getVoteProjectAnalytics,
  getGoogleKeywordResult,
  getWebsiteAnalysis
}