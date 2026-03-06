
import rewardTranModel from "../models/rewardTransaction"
import ProfileModel from "../models/profile"
import {
  getContestUserParticipation,
  getContestUserReward,
  claimUserContestReward,
} from "../helpers/contract/reward"
import {
  IListReward,
  IWithdrawReward,
  IListRewardHistory,
  IQueryRewardHistory,
  IDetailRewardHistory
} from "../types/vote"
import {
  queryHistory,
  queryHistoryCount,
  setDetailHistory,
} from "../utils/reward"
import {
  validateVoting
} from "../helpers/validateFunctionError"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listReward = async (data: IListReward) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const rewardtransaction = await rewardTranModel.aggregate([
      {
        $match: {
          profile: ObjectId(profileData._id),
          isWithdraw: false
        }
      },
      {
        $group:
        {
          _id: "$votingContest",
        }
      },
      {
        "$lookup":
        {
          "from": "votingcontests",
          "localField": "_id",
          "foreignField": "_id",
          "as": "votingContest"
        }
      },
      {
        "$unwind": "$votingContest"
      }
    ])

    let arrayReward = []
    for (let index = 0; index < rewardtransaction.length; index++) {
      const checkContractContest: any = await getContestUserReward(
        rewardtransaction[index]._id.toString(),
        profileData.address.toString()
      )

      if (checkContractContest) {
        if (checkContractContest.userEntriesReward && checkContractContest.userEntriesReward.length) {
          const sumReward = +checkContractContest.userCommentReward + +checkContractContest.userVoteReward
          const getProjectTran = await rewardTranModel.find({
            profile: ObjectId(profileData._id),
            votingContest: ObjectId(rewardtransaction[index]._id),
            isWithdraw: false
          }, {
            project: 1
          }).populate({
            path: 'project',
            select: '_id nameToken name icon'
          })

          let arrayProjectReward = []
          let arrayProjectNoReward = []
          for (let index2 = 0; index2 < getProjectTran.length; index2++) {
            const checkProject = checkContractContest.userEntriesReward.findIndex((x: any) => {
              return x.projectId.toString() === getProjectTran[index2].project._id.toString()
            })
            if (checkProject < 0) {
              arrayProjectNoReward.push(getProjectTran[index2].project)
            } else {
              arrayProjectReward.push({
                _id: getProjectTran[index2].project._id,
                nameToken: getProjectTran[index2].project.nameToken,
                name: getProjectTran[index2].project.name,
                icon: getProjectTran[index2].project.icon,
                rewardVote: +checkContractContest.userEntriesReward[checkProject].entryVoteReward,
                rewardComment: +checkContractContest.userEntriesReward[checkProject].entryCommentReward,
                reward: +checkContractContest.userEntriesReward[checkProject].entryVoteReward +
                  +checkContractContest.userEntriesReward[checkProject].entryCommentReward,
              })
            }
          }
          if (arrayProjectReward.length && sumReward > 0) {
            arrayReward.push({
              votingContestId: rewardtransaction[index].votingContest._id,
              startTimeAt: (new Date(rewardtransaction[index].votingContest.startTimeAt)).getTime(),
              endTimeAt: (new Date(rewardtransaction[index].votingContest.endTimeAt)).getTime(),
              type: rewardtransaction[index].votingContest.type,
              projects: arrayProjectReward,
              readyWithdraw: checkContractContest.userClaimed == false ? true : false,
              rewardVote: +checkContractContest.userVoteReward,
              rewardComment: +checkContractContest.userCommentReward,
              reward: sumReward,
            })
          } else {
            arrayReward.push({
              votingContestId: rewardtransaction[index].votingContest._id,
              startTimeAt: (new Date(rewardtransaction[index].votingContest.startTimeAt)).getTime(),
              endTimeAt: (new Date(rewardtransaction[index].votingContest.endTimeAt)).getTime(),
              type: rewardtransaction[index].votingContest.type,
              projects: arrayProjectNoReward,
              readyWithdraw: false,
              rewardVote: 0,
              rewardComment: 0,
              reward: 0,
            })
          }
          if (arrayProjectNoReward.length) {
            arrayReward.push({
              votingContestId: rewardtransaction[index].votingContest._id,
              startTimeAt: (new Date(rewardtransaction[index].votingContest.startTimeAt)).getTime(),
              endTimeAt: (new Date(rewardtransaction[index].votingContest.endTimeAt)).getTime(),
              type: rewardtransaction[index].votingContest.type,
              projects: arrayProjectNoReward,
              readyWithdraw: false,
              rewardVote: 0,
              rewardComment: 0,
              reward: 0,
            })
          }
        } else {
          const getProjectTran = await rewardTranModel.find({
            profile: ObjectId(profileData._id),
            votingContest: ObjectId(rewardtransaction[index]._id),
            isWithdraw: false
          }, {
            project: 1
          }).populate({
            path: 'project',
            select: '_id nameToken name icon'
          })
          const reGetProject = getProjectTran.map(x => {
            return {
              _id: x.project._id,
              nameToken: x.project.nameToken,
              name: x.project.name,
              icon: x.project.icon,
              rewardVote: 0,
              rewardComment: 0,
              reward: 0,
            }
          })
          arrayReward.push({
            votingContestId: rewardtransaction[index].votingContest._id,
            startTimeAt: (new Date(rewardtransaction[index].votingContest.startTimeAt)).getTime(),
            endTimeAt: (new Date(rewardtransaction[index].votingContest.endTimeAt)).getTime(),
            type: rewardtransaction[index].votingContest.type,
            projects: reGetProject,
            readyWithdraw: false,
            rewardVote: 0,
            rewardComment: 0,
            reward: 0,
          })
        }
      } else {
        throw `userVoteParticipation is not found`
      }
    }
    arrayReward = arrayReward.filter(objReward => objReward.reward != 0);
    arrayReward.sort(function (a, b) {
      return a.startTimeAt - b.startTimeAt;
    })
    return {
      data: arrayReward
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const withdrawReward = async (data: IWithdrawReward) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const dateTime = new Date().getTime()
    const checkContractContest: any = await getContestUserReward(
      data.votingContestId.toString(),
      profileData.address.toString()
    )
    if (process.env.VOTE_ADDRESS != "") {
      const getReward: any = await claimUserContestReward(
        data.votingContestId.toString(),
        profileData.address.toString()
      )
      if (getReward) {
        if (getReward.status !== true) {
          await validateVoting(getReward.message)
        }
      } else {
        throw `Smart contract ERROR!!`
      }
    }


    let arrayResult = []
    if (checkContractContest) {
      for (let index = 0; index < checkContractContest.userEntriesReward.length; index++) {
        const rewardtransaction = await rewardTranModel.findOneAndUpdate({
          profile: profileData._id,
          project: checkContractContest.userEntriesReward[index].projectId,
          votingContest: data.votingContestId,
        }, {
          isWithdraw: true,
          reward: +checkContractContest.userEntriesReward[index].entryVoteReward +
            +checkContractContest.userEntriesReward[index].entryCommentReward,
          rewardVote: +checkContractContest.userEntriesReward[index].entryVoteReward,
          rewardComment: +checkContractContest.userEntriesReward[index].entryCommentReward,
          claimAt: dateTime
        }, {
          returnOriginal: false
        })
        arrayResult.push({
          votingContest: rewardtransaction.votingContest,
          project: rewardtransaction.project,
          isWithdraw: rewardtransaction.isWithdraw,
          reward: rewardtransaction.reward,
          rewardVote: rewardtransaction.rewardVote,
          rewardComment: rewardtransaction.rewardComment,
        })
      }
    }

    return {
      data: arrayResult
    }


  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listHistory = async (data: IListRewardHistory) => {
  try {
    let page = 0
    let sort = { claimAt: -1 }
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

    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const countAgg: any = await rewardTranModel.aggregate(queryHistoryCount({
      profileId: profileData._id,
    }))
    const count = countAgg.length ? countAgg[0].total : 0
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await rewardTranModel.aggregate(queryHistory({
      profileId: profileData._id,
      sort: sort,
      skip: skip,
      limit: limit
    }))
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailHistory = async (data: IDetailRewardHistory) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const result = await rewardTranModel.find({
      profile: profileData._id,
      votingContest: data.votingContestId
    }).populate({
      path: 'votingContest',
      select: 'type startTimeAt endTimeAt'
    }).populate({
      path: 'project',
      select: 'name nameToken icon'
    })
    return {
      data: await setDetailHistory(result)
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export {
  listHistory,
  listReward,
  withdrawReward,
  detailHistory
}