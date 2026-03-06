import {
  IQueryRewardHistory,
  IDetailRewardHistory
} from "../types/vote"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

export const setDetailHistory = async (arrayDataHistory) => {
  let sumReward = 0
  let arrayProject = []
  for (let index = 0; index < arrayDataHistory.length; index++) {
    arrayProject.push({
      name: arrayDataHistory[index].project.name,
      nameToken: arrayDataHistory[index].project.nameToken,
      icon: arrayDataHistory[index].project.icon,
      rewardVote: arrayDataHistory[index].rewardVote,
      rewardComment: arrayDataHistory[index].rewardComment,
    })
    sumReward += arrayDataHistory[index].rewardVote + arrayDataHistory[index].rewardComment
  }
  return arrayDataHistory.length ? {
    type: arrayDataHistory[0].votingContest.type,
    startTimeAt: (new Date(arrayDataHistory[0].votingContest.startTimeAt)).getTime(),
    endTimeAt: (new Date(arrayDataHistory[0].votingContest.endTimeAt)).getTime(),
    claimDate: (new Date(arrayDataHistory[0].claimAt)).getTime(),
    countProject: arrayDataHistory.length,
    reward: sumReward,
    project: arrayProject
  } : {
    type: "",
    startTimeAt: 0,
    endTimeAt: 0,
    claimDate: 0,
    countProject: 0,
    reward: 0,
    project: []
  }
}

export const queryHistory = (data: IQueryRewardHistory) => {
  return [
    {
      $match: {
        profile: ObjectId(data.profileId),
        isWithdraw: true
      }
    },
    {
      $group:
      {
        _id: "$votingContest",
        reward: { $sum: "$reward" },
        rewardVote: { $sum: "$rewardVote" },
        rewardComment: { $sum: "$rewardComment" },
        sumProject: { $sum: 1 },
        claimAt: { $first: '$claimAt' }
      }
    }, {
      "$lookup":
      {
        "from": "votingcontests",
        "localField": "_id",
        "foreignField": "_id",
        "as": "votingContest"
      }
    }, {
      "$unwind": "$votingContest"
    }, {
      "$project": {
        "_id": "$_id",
        "reward": "$reward",
        "rewardVote": "$rewardVote",
        "rewardComment": "$rewardComment",
        "sumProject": "$sumProject",
        "type": "$votingContest.type",
        "claimAt": { $toLong: "$claimAt"},
      }
    }, {
      $sort: data.sort
    },
    {
      $skip: +data.skip
    },
    {
      $limit: +data.limit
    }
  ]
}

export const queryHistoryCount = (data: IQueryRewardHistory) => {
  return [
    {
      $match: {
        profile: ObjectId(data.profileId),
        isWithdraw: true
      }
    },
    {
      $group:
      {
        _id: "$votingContest",
      }
    }, {
      $count: "total"
    }
  ]
}