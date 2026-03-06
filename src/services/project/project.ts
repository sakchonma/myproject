import ProjectModel from "../../models/project"
import ProjectTempModel from "../../models/projectTemp"
import ProjectLikeModel from "../../models/projectLike"
import ProjectFollowModel from "../../models/projectFollow"
import PartnerModel from "../../models/partner"
import RoadmapModel from "../../models/roadmap"
import ArticleModel from "../../models/article"
import BannerModel from "../../models/banner"
import TeamAndAdvisorModel from "../../models/teamAndAdvisor"
import projectPriceExchangeDetailModel from "../../models/projectPriceExchangeDetail"
import VotingContestModel from "../../models/votingContest"
import VotingModel from "../../models/vote"
import {
  COUNTVIEW_CONFIG
} from "../../consts/project"
import {
  checkPackage
} from "../../utils/package"
import {
  setProject,
  setPartner,
  setRoadmap,
  setArticle,
  getListProjectContestRadis,
  setProjectFollow,
  setTeamAndAdvisor,
  getListProjectRadis
} from "../../utils/project/project"
import {
  checkTags,
  checkSortList,
  checkStatusProject,
  checkOnChain
} from "../../utils/project/projectTemp"
import {
  IDetailProject,
  IProjectFollow,
  IProjectLike,
  IProjectList,
  IProjectListFollow,
  IQuery,
  IQueryContest,
} from "../../types/project"
import {
  IPartnerList,
  IQuery as IQueryPartner,
} from "../../types/partner"
import {
  ITeamAndAdvisorList,
  IQuery as IQueryTeamAndAdvisor,
} from "../../types/teamAndAdvisor"
import {
  IRoadmapList,
  IQuery as IQueryRoadmap,
} from "../../types/roadmap"
import {
  IArticleList,
  IQuery as IQueryArticle
} from "../../types/article"
import {
  SORTLISTTYPE
} from "../../consts/project"
import ProjectView from "../../models/projectView"
import { checkPageLimit } from "../../helpers/validateFunction"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId
import { prepareQuery } from "../../helpers/query"

const detailProject = async (data: IDetailProject) => {
  try {

    if (!data.name && !data.projectId && !data.nameToken) {
      throw `Require at least one field from 'name, projectId, nameToken'`
    }

    let query = null
    if (data.name) {
      query = {
        name: data.name,
        active: true
      }
    } else if (data.projectId) {
      query = {
        _id: data.projectId,
        active: true
      }
    } else {
      query = {
        nameToken: data.nameToken.toUpperCase(),
        active: true
      }
    }

    const foundProject = await ProjectModel.findOne(
      query
    ).lean()

    if (!foundProject) {
      throw `Project is not found`
    }

    const dateTime = new Date()
    const dateGetTime = new Date().getTime()

    const projectView = await ProjectView.findOne({
      ipAddress: data.ipAddress
    }).sort({
      createdAt: -1
    }).lean()

    if (projectView) {
      const time: number = dateGetTime - projectView.createdAt
      if (time > COUNTVIEW_CONFIG) {
        await ProjectModel.updateOne(query, {
          $inc: {
            view: 1
          },
          updatedAt: dateGetTime
        })
        const saveCountProjectView = new ProjectView({
          project: foundProject._id,
          ipAddress: data.ipAddress,
          createdAt: dateGetTime,
          updatedAt: dateGetTime
        })
        await saveCountProjectView.save()
      }
    } else {
      await ProjectModel.updateOne(query, {
        $inc: {
          view: 1
        },
        updatedAt: dateGetTime
      })
      const saveCountProjectView = new ProjectView({
        project: foundProject._id,
        ipAddress: data.ipAddress,
        createdAt: dateGetTime,
        updatedAt: dateGetTime
      })
      await saveCountProjectView.save()
    }

    const projectResultView = await ProjectModel.findOne(query,
      {
        returnOriginal: false
      }).populate({
        path: 'profile',
        select: '_id address name'
      }).populate({
        path: "onChainId",
        select: "name image"
      })
      .lean()
    if (!projectResultView) {
      throw `projectId is not found`
    }
    const projectTempId = await ProjectTempModel.findOne({
      project: projectResultView._id
    }, {
      _id: 1
    }).lean()

    const projectLike = await ProjectLikeModel.findOne({
      project: projectResultView._id,
    })
      .select({
        total: { $size: '$like' }
      })
      .lean()

    const projectFollow = await ProjectFollowModel.findOne({
      project: projectResultView._id,
    })
      .select({
        total: { $size: '$follow' }
      }).lean()

    const banner = await BannerModel.aggregate([
      {
        $match: {
          profile: projectResultView.profile._id,
          active: true,
          startAt: { $lte: dateTime },
          endAt: { $gte: dateTime },
          type: "header"
        }
      },
      {
        $sample: { size: 1 }
      }, {
        $project: {
          "title": 1,
          "linkUrl": 1,
          "imageUrl": 1,
          "size": 1,
        }
      }
    ])

    let checkUserLike = false
    let checkUserFollow = false

    if (data.userId) {
      checkUserLike = await ProjectLikeModel.findOne({
        project: projectResultView._id,
        like: data.userId
      }).select({ _id: 1 }).lean()
      checkUserFollow = await ProjectFollowModel.findOne({
        project: projectResultView._id,
        follow: data.userId
      }).select({ _id: 1 }).lean()
    }

    let exchange = []
    if (projectResultView.exchange.length) {
      for (let index = 0; index < projectResultView.exchange.length; index++) {
        const specificName = projectResultView.exchange[index].name + '_' + projectResultView.exchange[index].symbol + '_' + projectResultView.exchange[index].tradingPair
        const projectPriceData = await projectPriceExchangeDetailModel.findOne({
          specificName: specificName
        }).select({
          _id: 0,
          createdAt: 0,
          updatedAt: 0,
          buy: 0,
          sell: 0,
          specificName: 0,
          __v: 0
        }).lean()
        if (projectPriceData) {
          exchange.push({
            ...projectResultView.exchange[index]._doc,
            exchangeData: {
              ...projectPriceData,
              time: projectPriceData.updatedAt
            }
          })
        }
      }
    }

    let summary = null
    const foundVoting = await VotingModel.aggregate([
      {
        $match: {
          project: projectResultView._id
        }
      },
      {
        $group: {
          _id: "$project",
          totalVote: { $sum: "$avgVote" },
          count: { $sum: 1 }
        }
      }
    ]);

    if (foundVoting[0]) {
      summary = (foundVoting[0].totalVote / foundVoting[0].count).toFixed(2)
    }

    return {
      data: {
        _id: projectResultView._id,
        name: projectResultView.name,
        nameToken: projectResultView.nameToken,
        description: projectResultView.description,
        icon: projectResultView.icon,
        view: projectResultView.view,
        whitePaper: projectResultView.whitePaper,
        onePager: projectResultView.onePager,
        tokenomics: projectResultView.tokenomics,
        supply: projectResultView.supply !== null ? projectResultView.supply : '-',
        maxSupply: projectResultView.maxSupply !== null ? projectResultView.maxSupply : '-',
        totalSupply: projectResultView.totalSupply !== null ? projectResultView.totalSupply : '-',
        summary: summary,
        exchange: exchange,
        rating: projectResultView.rating,
        countVoting: projectResultView.countVoting,
        like: projectLike ? projectLike.total : 0,
        follow: projectFollow ? projectFollow.total : 0,
        isLike: checkUserLike ? true : false,
        isFollow: checkUserFollow ? true : false,
        profile: projectResultView.profile,
        projectTempId: projectTempId ? projectTempId._id : '',
        //-----
        change24Percent: projectResultView.change24Percent ? projectResultView.change24Percent : 0,
        marketCap: projectResultView.marketCap !== null ? projectResultView.marketCap : '-',
        price: projectResultView.price ? projectResultView.price : 0,
        priceBTC: projectResultView.priceBTC ? projectResultView.priceBTC : 0,
        volValue: projectResultView.volValue !== null ? projectResultView.volValue : '-',
        //-----
        onChain: projectResultView.onChain,
        chainImage: projectResultView.onChainId ? projectResultView.onChainId.image : '',
        tags: projectResultView.tags,
        contacts: projectResultView.contacts,
        statusApprove: projectResultView.statusApprove,
        headerImg: projectResultView.headerImg ? projectResultView.headerImg : '',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailAllPartner = async (data: IPartnerList) => {
  try {
    let query: IQueryPartner = {}
    query.project = data.projectId

    const page = data.page
    const sort = '-index'

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await PartnerModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await PartnerModel
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setPartner(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailAllRoadmap = async (data: IRoadmapList) => {
  try {
    let query: IQueryRoadmap = {}
    query.project = data.projectId

    const page = data.page
    const sort = '-index'

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await RoadmapModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await RoadmapModel
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setRoadmap(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listProject = async (data: IProjectList) => {
  try {
    let query: IQuery = {}
    let page = 0
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }
    if (!await checkStatusProject(data.statusProject)) {
      throw `Status Project is wrong`
    }
    if (!await checkOnChain(data.onChain)) {
      throw `onChain is wrong`
    }

    let sort = data.sort != "createdAt" ?
      data.sortAsc ? JSON.parse('{"' + data.sort + '":1,"createdAt":-1}') : JSON.parse('{"' + data.sort + '":-1,"createdAt":-1}') :
      data.sortAsc ? JSON.parse('{"' + data.sort + '":1}') : JSON.parse('{"' + data.sort + '":-1}')
    let collation = {}
    if (data.sort != "createdAt") { collation = JSON.parse('{"locale": "en_US", "numericOrdering": true}') }

    if (data.sort == SORTLISTTYPE[2]) {
      sort = data.sortAsc ? JSON.parse('{"hasChange24Percent":-1,"change24PercentNumber":1,"_id":-1}') : JSON.parse('{"hasChange24Percent":-1,"change24PercentNumber":-1,"_id":-1}')
    }

    query.active = true

    if (
      data &&
      data.name
    ) {
      query.$or = [{
        name: { '$regex': await prepareQuery(data.name), '$options': 'i' }
      }, {
        nameToken: { '$regex': await prepareQuery(data.name), '$options': 'i' }
      }]
    }
    if (
      data &&
      data.nameToken
    ) {
      query.$or = [{
        name: { '$regex': await prepareQuery(data.nameToken), '$options': 'i' }
      }, {
        nameToken: { '$regex': await prepareQuery(data.nameToken), '$options': 'i' }
      }]
    }
    if (
      data &&
      data.tags
    ) {
      const tags = data.tags.replace(/ /g, '').split(',')
      const arrayTags = data.tags.split(',')
      if (!await checkTags(arrayTags)) {
        throw `Tags is wrong`
      }
      query.tags = { $in: tags }
    }
    if (
      data &&
      data.statusProject
    ) {
      query.statusProject = data.statusProject
    }
    if (
      data &&
      data.onChain
    ) {
      query.onChain = data.onChain
    }
    if (
      data &&
      data.isFreeToPlay
    ) {
      query.isFreeToPlay = data.isFreeToPlay
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await ProjectModel.countDocuments(query)
    let queryContest: IQueryContest = {}
    if (
      data &&
      data.type
    ) {
      if (!await checkPackage(data.type)) {
        throw `type is wrong`
      }
      const atTime = new Date()
      queryContest.type = data.type
      queryContest.endTimeAt = {
        $gte: atTime
      }
      queryContest.startTimeAt = {
        $lte: atTime
      }
      queryContest.active = true
      const nameRadis = data.tags +
        data.page.toString() +
        data.limit.toString() +
        data.sort +
        data.type +
        data.name +
        data.nameToken
      const result = await getListProjectContestRadis(
        nameRadis,
        queryContest,
        query,
        sort,
        limit,
        skip
      )
      return {
        count: result.count.length ? result.count[0].sumVote : 0,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: result.data.length > 0 ? await setProject(result.data) : [],
      }
    } else if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    } else {
      const nameRadis = 'ListProjectRedis'
      const resultRedis = await getListProjectRadis(
        nameRadis,
      )
      let result = resultRedis.data;
  
      const namePattern = data && data.name ? new RegExp(await prepareQuery(data.name), 'i') : null;
      const nameTokenPattern = data && data.nameToken ? new RegExp(await prepareQuery(data.nameToken), 'i') : null;
      const tagsPattern = data && data.tags ? data.tags.replace(/ /g, '').split(',') : null;

      result = result.filter(item =>
        ((namePattern ? namePattern.test(item.name) : true) || (namePattern ? namePattern.test(item.nameToken) : true)) &&
        ((nameTokenPattern ? nameTokenPattern.test(item.name) : true) || (nameTokenPattern ? nameTokenPattern.test(item.name) : true)) &&
        (tagsPattern ? tagsPattern.some(tag => item.tags.includes(tag)) : true) &&
        (data.statusProject ? item.statusProject === data.statusProject : true) &&
        (data.onChain ? item.onChain === data.onChain : true) &&
        (data.isFreeToPlay ? item.isFreeToPlay === data.isFreeToPlay : true)
      );

      switch (data.sort) {
        case "createdAt":
          result.sort((a, b) => (data.sortAsc ? a.createdAt - b.createdAt : b.createdAt - a.createdAt));
          break;
        case SORTLISTTYPE[2]:
          result.sort((a, b) => (data.sortAsc ? a.hasChange24Percent - b.hasChange24Percent : b.hasChange24Percent - a.hasChange24Percent));
          break;
        default:
          if (data.sort) {
            result.sort((a, b) => (data.sortAsc ? a[data.sort] - b[data.sort] : b[data.sort] - a[data.sort]));
          }
          break;
      }

      result = await checkPageLimit(result, data.limit, data.page)

      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: result.length > 0 ? await setProject(result) : [],
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const likeProject = async (data: IProjectLike) => {
  try {

    const project = await ProjectModel.findOne({
      _id: data.projectId
    }).lean()
    if (!project) {
      throw `Project is not found`
    }
    const checkLike = await ProjectLikeModel.findOne({
      project: project._id
    }).lean()
    const dateTime = new Date().getTime()
    let statusLike = true
    if (checkLike) {
      const checkUserLike = await ProjectLikeModel.findOne({
        _id: checkLike._id,
        like: data.userId
      }).select({ _id: 1 }).lean()

      if (checkUserLike) {
        await ProjectLikeModel.findOneAndUpdate({
          project: project._id
        }, {
          $pull: {
            like: data.userId
          },
          updatedAt: dateTime
        })
        statusLike = false
      } else {
        await ProjectLikeModel.findOneAndUpdate({
          project: project._id
        }, {
          $push: {
            like: data.userId
          },
          updatedAt: dateTime
        })
        statusLike = true
      }
    } else {
      const newProjectLike = new ProjectLikeModel({
        project: project._id,
        like: [data.userId],
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await newProjectLike.save()
      statusLike = true
    }
    const projectLike = await ProjectLikeModel.findOne({
      project: project._id,
    }, {
      total: { $size: "$like" }
    }).lean()

    return {
      data: {
        projectId: project._id,
        statusLike: statusLike,
        address: data.address,
        like: projectLike ? projectLike.total : 0
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const followProject = async (data: IProjectFollow) => {
  try {
    const project = await ProjectModel.findOne({
      _id: data.projectId
    }).lean()
    if (!project) {
      throw `Project is not found`
    }
    const checkFollow = await ProjectFollowModel.findOne({
      project: project._id
    }).select({
      _id: 1
    }).lean()
    const dateTime = new Date().getTime()
    let statusFollow = true
    if (checkFollow) {
      const checkUserFollow = await ProjectFollowModel.findOne({
        _id: checkFollow._id,
        follow: data.userId
      }).select({
        _id: 1
      }).lean()

      if (checkUserFollow) {
        await ProjectFollowModel.updateOne({
          project: project._id
        }, {
          $pull: {
            follow: data.userId
          },
          updatedAt: dateTime
        })
        statusFollow = false
      } else {
        await ProjectFollowModel.updateOne({
          project: project._id
        }, {
          $push: {
            follow: data.userId
          },
          updatedAt: dateTime
        })
        statusFollow = true
      }
    } else {
      const newProjectFollow = new ProjectFollowModel({
        project: project._id,
        follow: [data.userId],
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await newProjectFollow.save()
      statusFollow = true
    }
    const projectFollow = await ProjectFollowModel.findOne({
      project: project._id,
    }).select({
      total: { $size: '$follow' }
    }).lean()
    return {
      data: {
        projectId: project._id,
        statusFollow: statusFollow,
        address: data.address,
        follow: projectFollow ? projectFollow.total : 0
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailAllArticle = async (data: IArticleList) => {
  try {
    let query: IQueryArticle = {}
    let page = 0
    let sort = '-index'

    if (
      data &&
      data.projectId
    ) {
      query.project = data.projectId
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await ArticleModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await ArticleModel
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setArticle(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listProjectFollow = async (data: IProjectListFollow) => {
  try {
    let page = 0
    if (
      data &&
      data.page
    ) {
      page = data.page
    }
    let queryTags = {}
    if (
      data &&
      data.tags
    ) {
      const tags = data.tags.replace(/ /g, '').split(',')
      const arrayTags = data.tags.split(',')
      if (!await checkTags(arrayTags)) {
        throw `Tags is wrong`
      }
      queryTags = {
        "project.tags":
        {
          $in: tags
        }
      }
    }
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const totalFollower = await ProjectFollowModel.aggregate(
      [
        {
          $match: {
            follow: ObjectId(data.profileId)
          }
        },
        {
          "$lookup":
          {
            "from": "projects",
            "localField": "project",
            "foreignField": "_id",
            "as": "project"
          }
        }, {
          "$unwind": "$project"
        },
        {
          $match: queryTags
        },
        {
          $count: "total"
        }
      ]
    )
    const count: number = totalFollower.length > 0 ? totalFollower[0].total : 0
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    } else {
      const result = await ProjectFollowModel.aggregate(
        [
          {
            $match: {
              follow: ObjectId(data.profileId)
            }
          },
          {
            "$lookup":
            {
              "from": "projects",
              "localField": "project",
              "foreignField": "_id",
              "as": "project"
            }
          },
          {
            "$unwind": "$project"
          },
          {
            $match: queryTags
          },
          {
            $skip: skip
          },
          {
            $limit: limit
          }
        ])
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: result.length > 0 ? await setProjectFollow(result) : [],
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailAllTeamAndAdvisor = async (data: ITeamAndAdvisorList) => {
  try {
    let query: IQueryTeamAndAdvisor = {}
    let page = 0
    let sort = data.sort ? data.sort : '-index'

    if (
      data &&
      data.projectId
    ) {
      query.project = data.projectId
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await TeamAndAdvisorModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await TeamAndAdvisorModel
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setTeamAndAdvisor(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  detailAllRoadmap,
  detailAllPartner,
  detailProject,
  listProject,
  likeProject,
  followProject,
  detailAllArticle,
  listProjectFollow,
  detailAllTeamAndAdvisor
}