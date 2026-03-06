import {
  getPriceFromRadis,
  getPriceFromRadisBTC
} from "../../helpers/exchange"
import {
  FIXED
} from "../../consts/project"
import VotingContestModel from "../../models/votingContest"
import ProjectModel from "../../models/project"
import { redisClient, promisify } from "../../helpers/redisClient"

export const setHistoryProject = async (data?: any) => {
  if (!data) {
    return []
  }
  let arrayHistory = []
  for (let index = 0; index < data.length; index++) {
    arrayHistory.push({
      _id: data[index]._id,
      profile: data[index].profile,
      projectTemp: data[index].projectTemp ? {
        _id: data[index].projectTemp._id,
        title: data[index].projectTemp.name
      } : null,
      action: data[index].action,
      tempPartner: data[index].tempPartner ? {
        _id: data[index].tempPartner._id,
        title: data[index].tempPartner.name
      } : null,
      tempRoadmap: data[index].tempRoadmap ? data[index].tempRoadmap : null,
      tempArticle: data[index].tempArticle ? data[index].tempArticle : null,
      banner: data[index].banner ? data[index].banner : null,
      status: data[index].status,
      event: data[index].event,
      createdAt: (new Date(data[index].createdAt)).getTime(),
    })
  }
  return arrayHistory
}

export const setRoadmap = async (data?: any) => {
  if (!data) {
    return []
  }
  let roadmap = []
  for (let index = 0; index < data.length; index++) {
    roadmap.push({
      _id: data[index]._id,
      title: data[index].title,
      header: data[index].header,
      description: data[index].description,
      index: data[index].index,
      isSuccess: data[index].isSuccess,
      startDate: (new Date(data[index].startDate)).getTime(),
      statusApprove: data[index].statusApprove,
    })
  }
  return roadmap
}

export const setPartner = async (data?: any) => {
  if (!data) {
    return []
  }
  let partner = []
  for (let index = 0; index < data.length; index++) {
    partner.push({
      _id: data[index]._id,
      project: data[index].project,
      index: data[index].index,
      name: data[index].name,
      urlContract: data[index].urlContract,
      logo: data[index].logo,
      statusApprove: data[index].statusApprove,
    })
  }
  return partner
}

export const setTeamAndAdvisor = async (data?: any) => {
  if (!data) {
    return []
  }
  let teamAndAdvisor = []
  for (let index = 0; index < data.length; index++) {
    teamAndAdvisor.push({
      _id: data[index]._id,
      project: data[index].project,
      index: data[index].index,
      name: data[index].name,
      profileImg: data[index].profileImg,
      position: data[index].position,
      contacts: data[index].contacts,
      statusApprove: data[index].statusApprove,
    })
  }
  return teamAndAdvisor
}

export const setProject = async (data?: any) => {
  if (!data) {
    return []
  }
  let projects = []
  for (let index = 0; index < data.length; index++) {
    // let dataExchange: any = {}
    // if (data[index].exchange.length) {
    //   dataExchange = await getPriceFromRadis({
    //     projectId: data[index]._id,
    //     name: data[index].nameToken
    //   })
    // }
    projects.push({
      _id: data[index]._id,
      name: data[index].name,
      nameToken: data[index].nameToken,
      addressToken: data[index].addressToken,
      view: data[index].view,
      rating: data[index].rating,
      countVoting: data[index].countVoting,
      icon: data[index].icon,
      onChain: data[index].onChainId ? data[index].onChainId.name : data[index].onChain,
      exchange: data[index].exchange,
      change24Percent: data[index].change24Percent ? data[index].change24Percent : 0,
      change24: data[index].change24 ? data[index].change24 : 0,
      marketCap: data[index].marketCap ? data[index].marketCap : 0,
      price: data[index].price ? data[index].price : 0,
      volValue: data[index].volValue ? data[index].volValue : 0,
      tags: data[index].tags,
      startDate: (new Date(data[index].startDate)).getTime(),
      statusApprove: data[index].statusApprove,
      headerImg: data[index].headerImg ? data[index].headerImg : '',
      thumbnail: data[index].thumbnail ? data[index].thumbnail : '',
      statusProject: data[index].statusProject ? data[index].statusProject : '',
      isFreeToPlay: data[index].isFreeToPlay ? data[index].isFreeToPlay : false,
      onChainId: data[index].onChainId ? data[index].onChainId._id : '',
      imageChain: data[index].onChainId ? data[index].onChainId.image : ''
    })
  }
  return projects
}

export const setArticle = async (data?: any) => {
  if (!data) {
    return []
  }
  let article = []
  for (let index = 0; index < data.length; index++) {
    article.push({
      _id: data[index]._id,
      title: data[index].title,
      detail: data[index].detail,
      link: data[index].link,
      imageUrl: data[index].imageUrl,
      index: data[index].index,
      startDate: (new Date(data[index].startDate)).getTime(),
    })
  }
  return article
}

export const setVotingContest = async (data?: any) => {
  if (!data) {
    return []
  }
  let votingContest = []
  for (let index = 0; index < data.length; index++) {
    votingContest.push({
      _id: data[index]._id,
      project: data[index].project,
      type: data[index].type,
      active: data[index].active,
      startTimeAt: (new Date(data[index].startTimeAt)).getTime(),
      endTimeAt: (new Date(data[index].endTimeAt)).getTime()
    })
  }
  return votingContest
}

export const voteContestProjRes = async (data?: any) => {
  if (!data) {
    return []
  }
  let project = []
  for (let index = 0; index < data.length; index++) {
    project.push({
      _id: data[index]._id,
      name: data[index].name,
      description: data[index].description,
      contacts: data[index].contacts,
      startDate: (new Date(data[index].startDate)).getTime()
    })
  }
  return project
}

export const getListProjectContestRadis = async (
  nameRadis: String,
  queryContest?: any,
  query?: any,
  sort?: any,
  limit?: number,
  skip?: number
) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync(nameRadis)
    if (redisPrice === null) {

      const response = await getListProjectContest(queryContest, query, sort, limit, skip)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(nameRadis, 120, JSON.stringify(response))

        return response;
      } else {
        throw `getListProjectContestRadis error`
      }
    }
    return JSON.parse(redisPrice)
  } catch (error) {
    throw error
  }
}

export const getListProjectContest = async (
  queryContest?: any,
  query?: any,
  sort?: any,
  limit?: number,
  skip?: number
) => {
  return {
    data: await VotingContestModel.aggregate([
      {
        $match: {
          type: queryContest.type,
          endTimeAt: queryContest.endTimeAt,
          startTimeAt: queryContest.endTimeAt,
          active: queryContest.active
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
        "$lookup":
        {
          "from": "voteavgprojects",
          let: {
            votingContest: "$_id",
            project: "$project._id"
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$votingContest", "$$votingContest"] },
                    { $eq: ["$project", "$$project"] },
                    { $eq: ["$active", true] }
                  ]
                }
              }
            }, {
              $group:
              {
                _id: 0,
                avgRating: { $avg: "$rating" },
                sumVote: { $sum: "$countVoting" }
              }
            }
          ],
          "as": "voteavgproject"
        }
      }, {
        "$unwind": "$voteavgproject"
      },
      {
        $project:
        {
          "contestId": "$_id",
          "_id": "$project._id",
          "name": "$project.name",
          "nameToken": "$project.nameToken",
          "addressToken": "$project.addressToken",
          "view": "$project.view",
          "rating": "$voteavgproject.avgRating",
          "countVoting": "$voteavgproject.sumVote",
          "icon": "$project.icon",
          "onChain": "$project.onChain",
          "exchange": "$project.exchange",
          "tags": "$project.tags",
          "startDate": "$project.startDate",
          "statusApprove": "$project.statusApprove",
          "createdAt": "$project.createdAt",
        }
      }, {
        $match: query
      }, {
        $sort: sort
      },
      {
        $skip: +skip
      },
      {
        $limit: +limit
      }
    ]
    ),
    count: await countDocumentsProjectContest(queryContest, query, sort)
  }
}

export const countDocumentsProjectContest = async (
  queryContest?: any,
  query?: any,
  sort?: any
) => {
  return await VotingContestModel.aggregate([
    {
      $match: queryContest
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
      "$lookup":
      {
        "from": "voteavgprojects",
        let: {
          votingContest: "$_id",
          project: "$project._id"
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$votingContest", "$$votingContest"] },
                  { $eq: ["$project", "$$project"] },
                  { $eq: ["$active", true] }
                ]
              }
            }
          }, {
            $group:
            {
              _id: 0,
              avgRating: { $avg: "$rating" },
              sumVote: { $sum: "$countVoting" }
            }
          }
        ],
        "as": "voteavgproject"
      }
    }, {
      "$unwind": "$voteavgproject"
    },
    {
      $project:
      {
        "contestId": "$_id",
        "_id": "$project._id",
        "name": "$project.name",
        "nameToken": "$project.nameToken",
        "addressToken": "$project.addressToken",
        "view": "$project.view",
        "rating": "$voteavgproject.avgRating",
        "countVoting": "$voteavgproject.sumVote",
        "icon": "$project.icon",
        "onChain": "$project.onChain",
        "exchange": "$project.exchange",
        "tags": "$project.tags",
        "startDate": "$project.startDate",
        "statusApprove": "$project.statusApprove",
      }
    }, {
      $match: query
    }, {
      $group:
      {
        _id: 0,
        sumVote: { $sum: 1 }
      }
    }
  ]
  )
}

export const setProjectFollow = async (data?: any) => {
  if (!data) {
    return []
  }
  let projects = []
  for (let index = 0; index < data.length; index++) {
    const project = data[index].project
    let dataExchange: any = {}
    if (project.exchange.length) {
      dataExchange = await getPriceFromRadis({
        projectId: project._id,
        name: project.nameToken
      })
    }
    projects.push({
      _id: project._id,
      name: project.name,
      nameToken: project.nameToken,
      addressToken: project.addressToken,
      view: project.view,
      rating: project.rating,
      countVoting: project.countVoting,
      icon: project.icon,
      onChain: project.onChain,
      exchange: project.exchange,
      change24Percent: project.exchange.length ? dataExchange ? (dataExchange.changeRate).toFixed(FIXED) : 0 : 0,
      change24: project.exchange.length ? dataExchange ? (dataExchange.changePrice).toFixed(FIXED) : 0 : 0,
      marketCap: project.exchange.length ? dataExchange ? (dataExchange.last * project.supply).toFixed(FIXED) : 0 : 0,
      price: project.exchange.length ? dataExchange ? (dataExchange.last).toFixed(FIXED) : 0 : 0,
      tags: project.tags,
      startDate: (new Date(project.startDate)).getTime(),
      statusApprove: project.statusApprove,
    })
  }
  return projects
}

export const getListProjectRadis = async (
  nameRadis: string,
) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisResult = await getAsync(nameRadis)
    if (redisResult === null) {
      const response = await getListProject()
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(nameRadis, 60, JSON.stringify(response))

        return response;
      } else {
        throw `getListProjectRadis error`
      }
    }
    return JSON.parse(redisResult)
  } catch (error) {
    throw error
  }
}

export const getListProject = async () => {
  return {
    data: await ProjectModel.aggregate([{
      $match: { active: true }
    }, {
      $addFields: {
        change24PercentNumber: { $toDouble: '$change24Percent' }
      }
    }, {
      "$lookup":
      {
        "from": "chains",
        "localField": "onChainId",
        "foreignField": "_id",
        "as": "onChainId"
      },
    },
    { "$unwind": { "path": "$onChainId", "preserveNullAndEmptyArrays": true } }
    ]),
  }
}