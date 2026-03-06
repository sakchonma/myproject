
import voteModel from "../models/vote"
import VoteAvgProjectModel from "../models/voteAvgProject"
import votingContestModel from "../models/votingContest"
import rewardTransactionModel from "../models/rewardTransaction"
import commentModel from "../models/comment"
import {
  loggerInfoService
} from '../middlewares/log'

const mergeVoteAndComment = async (project, votingContest) => {
  let countVote = await voteModel.find({
    project: project,
    votingContest: votingContest,
  }).select({
    project: 1,
    votingContest: 1,
    profile: 1,
    address: 1,
    _id: 0
  }).lean()

  let countComment = await commentModel.find({
    project: project,
    votingContest: votingContest,
  }).select({
    project: 1,
    votingContest: 1,
    profile: 1,
    _id: 0
  }).populate({
    path: 'profile',
    select: '_id address'
  }).lean()

  let merge = []
  for (let i = 0; i < countVote.length; i++) {
    merge[(countVote[i].project).toString() + (countVote[i].votingContest).toString() + (countVote[i].profile).toString()] = {
      project: countVote[i].project,
      votingContest: countVote[i].votingContest,
      profile: countVote[i].profile,
      address: countVote[i].address
    }
  }
  for (let i = 0; i < countComment.length; i++) {
    merge[(countComment[i].project).toString() + (countComment[i].votingContest).toString() + (countComment[i].profile._id).toString()] = {
      project: countComment[i].project,
      votingContest: countComment[i].votingContest,
      profile: countComment[i].profile._id,
      address: countComment[i].profile.address
    }
  }
  return merge
}

const calculateReward = async () => {
  try {
    const atTime = new Date().getTime()
    const agendaEnv = process.env.AGENDA || null
    if (agendaEnv == "1") {
      const dataEndContest = await votingContestModel.find({
        endTimeAt: {
          $lte: atTime
        },
        active: true
      })
      for (let index = 0; index < dataEndContest.length; index++) {
        //update reward
        let logProject = ""
        const dateTime = new Date().getTime()
        for (let index2 = 0; index2 < dataEndContest[index].project.length; index2++) {
          const projectId = dataEndContest[index].project[index2];
          if (projectId) {
            const merge = await mergeVoteAndComment(projectId, dataEndContest[index]._id)
            for (var key of Object.keys(merge)) {
              const checkTran = await rewardTransactionModel.findOne({
                votingContest: merge[key].votingContest,
                project: merge[key].project,
                profile: merge[key].profile,
                isWithdraw: false,
              }).populate({
                path: 'profile',
                select: '_id address level role isVerifyJudges'
              })
              if (checkTran) {
                const updateReward = await rewardTransactionModel.findOneAndUpdate({
                  votingContest: merge[key].votingContest,
                  project: merge[key].project,
                  profile: merge[key].profile,
                  isWithdraw: false,
                }, {
                  updatedAt: dateTime,
                }, {
                  returnOriginal: false
                })
              } else {
                const saveReward = new rewardTransactionModel({
                  address: merge[key].address,
                  votingContest: merge[key].votingContest,
                  project: merge[key].project,
                  profile: merge[key].profile,
                  withdrawAt: null,
                  isWithdraw: false,
                  createdAt: dateTime,
                  updatedAt: dateTime,
                })
                await saveReward.save()
              }
            }
            logProject += `   ${projectId},\n`
            await VoteAvgProjectModel.findOneAndUpdate({
              votingContest: dataEndContest[index]._id,
              project: projectId
            }, {
              active: false,
              updatedAt: dateTime,
            })
          }
        }
        await votingContestModel.findOneAndUpdate({
          _id: dataEndContest[index]._id
        }, {
          active: false,
          updatedAt: dateTime,
        })
        loggerInfoService(`Function Close Contest Reward \n contestId: ${dataEndContest[index]._id} \n projectId:[ \n` + logProject + ` ]`, 'CAL-VOTE')
      }
      return true
    }
    return true
  } catch (error) {
    return false
  }
}

export {
  calculateReward
}