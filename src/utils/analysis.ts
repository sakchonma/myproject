import moment from "moment"
import { TOTAL_STEP as MAXPOINT, MAXPERCENT } from "../consts/analysis"
export const setHeatmapAnalysis = async (data?: any) => {
  if (!data) {
    return []
  }
  let heatmapAnalysis = []
  for (let index = 0; index < data.length; index++) {
    heatmapAnalysis.push({
      daysOfWeek: data[index].daysOfWeek,
      hours: data[index].hours,
      tweetCount: data[index].tweet_count,
    })
  }
  return heatmapAnalysis
}

export const setMentionedDayAnalysis = async (data?: any) => {
  if (!data) {
    return []
  }
  let mentionedDay = []
  for (let index = 0; index < data.length; index++) {
    mentionedDay.push({
      date: moment(data[index].startDate).format('YYYY-MM-DD'),
      relate: data[index].tweet_count,
    })
  }
  return mentionedDay
}

export const setListActiveAnalysis = async (data?: any) => {
  if (!data) {
    return []
  }
  let listActive = []
  for (let index = 0; index < data.length; index++) {
    listActive.push({
      date: moment(data[index].datetime).format('YYYY-MM-DD'),
      countTransaction: data[index].countTransaction,
    })
  }
  return listActive
}

export const setAvgScore = async (data?: any) => {
  if (!data) {
    return []
  }
  let avgScore = []
  for (let index = 0; index < data.length; index++) {
    avgScore.push({
      _id: data[index]._id,
      percentTokenAnalyze: data[index].percentTokenAnalyze,
      percentRoadmap: data[index].percentRoadmap,
      percentMarketing: data[index].percentMarketing,
      percentPaper: data[index].percentPaper,
      percentSocial: data[index].percentSocial,
      percentProdWeb: data[index].percentProdWeb,
      percentDevAdvisor: data[index].percentDevAdvisor,
      percentUserVolume: data[index].percentUserVolume,
      pointTokenAnalyze: data[index].pointTokenAnalyze,
      pointRoadmap: data[index].pointRoadmap,
      pointMarketing: data[index].pointMarketing,
      pointPaper: data[index].pointPaper,
      pointSocial: data[index].pointSocial,
      pointProdWeb: data[index].pointProdWeb,
      pointDevAdvisor: data[index].pointDevAdvisor,
      pointUserVolume: data[index].pointUserVolume,
      avgPercent: data[index].avgPoint,
      avgPoint: data[index].rating,
      countVoting: data[index].countVoting,
      active: data[index].active,
      createdAt: new Date(data[index].createdAt).getTime(),
      updatedAt: new Date(data[index].updatedAt).getTime(),
      project: data[index].project._id,
      maxPercent: MAXPERCENT,
      maxPoint: MAXPOINT,
      votingContest: {
        _id: data[index].votingContest._id,
        // project: data[index].votingContest.project,
        startTimeAt: new Date(data[index].votingContest.startTimeAt).getTime(),
        endTimeAt: new Date(data[index].votingContest.endTimeAt).getTime(),
        active: data[index].votingContest.active,
        createdAt: new Date(data[index].votingContest.createdAt).getTime(),
        updatedAt: new Date(data[index].votingContest.updatedAt).getTime(),
        type: data[index].votingContest.type,
      }
    })
  }
  return avgScore
}

export const queryRanking = (data) => {
  return [
    {
      "$match": {
        reportDate: {
          $eq: new Date(+data.reportDate)
        }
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
      $project:
      {
        "_id": 1,
        "project": { "name": 1, "nameToken": 1, "icon": 1 },
        "product": 1,
        "marketing": 1,
        "official": 1,
        "vote": 1,
        "totalPoint": 1,
        "reportDate": {
          "$toLong": "$reportDate"
        },
        "updatedAt": {
          "$toLong": "$updatedAt"
        },
        "createdAt": {
          "$toLong": "$createdAt"
        },
      }
    },
    {
      $sort: data.sort
    },
    {
      $skip: data.skip
    },
    {
      $limit: data.limit
    }
  ]
}

export const queryRankingCountAndMax = (data) => {
  return [
    {
      "$match": {
        reportDate: {
          $eq: new Date(+data.reportDate)
        }
      }
    },
    // {
    //   $count: "total"
    // }
    { "$group": {
      "_id": null,
      "count": { "$sum": 1 },
      "max": { "$max": "$totalPoint" },
    }}
  ]
}