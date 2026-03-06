import {
  POINT_VOTE
} from "../consts/pointVote"
import {
  ROLE
} from "../consts/profile"
import voteModel from "../models/vote"
import votingContestModel from "../models/votingContest"
import VoteWeightModel from "../models/voteWeight"
import VoteAvgProjectModel from "../models/voteAvgProject"
import {
  loggerErrorService,
  loggerInfoServiceNoDiscord
} from '../middlewares/log'
const FIXEDPOINT = 4
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const calculateProject = async () => {
  try {
    const atTime = new Date().getTime()
    const allProject = await votingContestModel.find({
      endTimeAt: {
        $gte: atTime
      },
      startTimeAt: {
        $lte: atTime
      },
      active: true
    })
    const agendaEnv = process.env.AGENDA || null

    if (agendaEnv == "1") {
      for (let index = 0; index < allProject.length; index++) {
        let sumSuccess = ""
        let sumFail = ""
        let noVote = ""
        if (allProject[index].project.length) {
          for (let index2 = 0; index2 < allProject[index].project.length; index2++) {
            const projectId = allProject[index].project[index2];
            const resultSum = await sumVoteToSumVotePoint(projectId, allProject[index]._id)
            if (resultSum == 1) {
              sumSuccess += `   ${projectId},\n`
            } else if (resultSum == 2) {
              noVote += `   ${projectId},\n`
            } else {
              sumFail += `   ${projectId},\n`
            }
          }
          if (sumSuccess != "") {
            loggerInfoServiceNoDiscord(`Function calVote success \n contestId: ${allProject[index]._id} \n projectId:[ \n` + sumSuccess + ` ]`, 'CAL-VOTE')
          }
          if (noVote != "") {
            loggerInfoServiceNoDiscord(`Function calVote No vote \n contestId: ${allProject[index]._id} \n projectId:[ \n` + noVote + ` ]`, 'CAL-VOTE')
          }

        }
      }
    }

    return true
  } catch (error: any) {
    loggerErrorService(
      "cal Error:" + (error.message ? error.message : error), 'CAL-VOTE'
    )
    return false
  }
}

const getPoint = async (verifyJudges, role, level) => {
  const point = POINT_VOTE.find((pointvote: any) => {
    return pointvote.verifyJudges === verifyJudges && pointvote.role.toString() === role.toString() && pointvote.level === level
  })
  return point ? point : false
}

const voteToVotePoint = async (voteId: any) => {
  try {
    const point = await voteModel.findOne({
      _id: voteId._id
    }).populate({
      path: 'profile',
      select: '_id address level role isVerifyJudges'
    })
    let indexRole = 0
    if (point.profile.role) {
      indexRole = ROLE.findIndex((role: any) => {
        return point.profile.role.toString() === role.toString()
      })
      if (indexRole < 0 || point.profile.role.toString() === "ADMIN") {
        throw `role invalid`
      }
    }
    const pointVote = await getPoint(
      point.profile.isVerifyJudges ? point.profile.isVerifyJudges : false,
      point.profile.role ? point.profile.role : ROLE[0],
      point.level ? point.level : 1,
    )
    if (pointVote) {
      const voteTokenAnalyze = +(point.voteTokenAnalyze * pointVote.tokenAnalyze).toFixed(FIXEDPOINT)
      const voteRoadmap = +(point.voteRoadmap * pointVote.roadmap).toFixed(FIXEDPOINT)
      const voteMarketing = +(point.voteMarketing * pointVote.marketing).toFixed(FIXEDPOINT)
      const votePaper = +(point.votePaper * pointVote.paper).toFixed(FIXEDPOINT)
      const voteSocial = +(point.voteSocial * pointVote.social).toFixed(FIXEDPOINT)
      const voteProdWeb = +(point.voteProdWeb * pointVote.prodWeb).toFixed(FIXEDPOINT)
      const voteDevAdvisor = +(point.voteDevAdvisor * pointVote.devAdvisor).toFixed(FIXEDPOINT)
      const voteUserVolume = +(point.voteUserVolume * pointVote.userVolume).toFixed(FIXEDPOINT)
      await voteModel.findOneAndUpdate({
        _id: voteId._id
      }, {
        pointTokenAnalyze: voteTokenAnalyze,
        pointRoadmap: voteRoadmap,
        pointMarketing: voteMarketing,
        pointPaper: votePaper,
        pointSocial: voteSocial,
        pointProdWeb: voteProdWeb,
        pointDevAdvisor: voteDevAdvisor,
        pointUserVolume: voteUserVolume,
        avgPoint: +((voteTokenAnalyze + voteRoadmap + voteMarketing + votePaper + voteSocial + voteProdWeb + voteDevAdvisor + voteUserVolume) / 8).toFixed(FIXEDPOINT),
        updatedAt: new Date().getTime(),
      })
      return true
    } else {
      loggerErrorService("GET POINT ERROR", 'CAL-VOTE')
      return false
    }
  } catch (error: any) {
    loggerErrorService(error.message ? error.message : error, 'CAL-VOTE')
    throw error.message ? error.message : error
  }
}

const sumVoteToSumVotePoint = async (projectId, votingContestId) => {
  try {
    const points = await sumVotePointAll(projectId, votingContestId)
    if (points[0]) {
      // cal weight     
      const weightJudges = await getWeightJudges(projectId, votingContestId)
      const weightUser = await getWeightUser(projectId, votingContestId)
      const weight = await calWeight(weightJudges, weightUser)
      const checkVoteWeight = await VoteWeightModel.findOne({
        project: ObjectId(projectId),
        votingContest: ObjectId(votingContestId),
      })
      const dateTime = new Date().getTime()
      if (checkVoteWeight) {
        await VoteWeightModel.findOneAndUpdate({
          project: ObjectId(projectId),
          votingContest: ObjectId(votingContestId),
        }, {
          pointTokenAnalyze: weight.tokenAnalyze,
          pointRoadmap: weight.roadmap,
          pointMarketing: weight.marketing,
          pointPaper: weight.paper,
          pointSocial: weight.social,
          pointProdWeb: weight.prodWeb,
          pointDevAdvisor: weight.devAdvisor,
          pointUserVolume: weight.userVolume,
          updatedAt: dateTime,
        })
      } else {
        const newVoteWeight: any = new VoteWeightModel({
          project: ObjectId(projectId),
          votingContest: ObjectId(votingContestId),
          pointTokenAnalyze: weight.tokenAnalyze,
          pointRoadmap: weight.roadmap,
          pointMarketing: weight.marketing,
          pointPaper: weight.paper,
          pointSocial: weight.social,
          pointProdWeb: weight.prodWeb,
          pointDevAdvisor: weight.devAdvisor,
          pointUserVolume: weight.userVolume,
          createdAt: dateTime,
          updatedAt: dateTime,
        })
        await newVoteWeight.save()
      }
      // end weight      
      // cal multiple point and weigth

      const pointMultiweigth = await calPointMultiweigth(weight, points[0])
      const pointMultiweigthPercent = await calPointMultiweigthPercent(pointMultiweigth)

      const lastCal = pointMultiweigth.tokenAnalyze
        + pointMultiweigth.roadmap
        + pointMultiweigth.marketing
        + pointMultiweigth.paper
        + pointMultiweigth.social
        + pointMultiweigth.prodWeb
        + pointMultiweigth.devAdvisor
        + pointMultiweigth.userVolume
      const avgCal = +((lastCal / 8) / 8 * 100).toFixed(FIXEDPOINT)
      const checkVoteAvg = await VoteAvgProjectModel.findOne({
        project: ObjectId(projectId),
        votingContest: ObjectId(votingContestId),
      })
      const countVoting = await voteModel.countDocuments({
        project: ObjectId(projectId),
        votingContest: ObjectId(votingContestId)
      })
      if (checkVoteAvg) {
        await VoteAvgProjectModel.findOneAndUpdate({
          project: ObjectId(projectId),
          votingContest: ObjectId(votingContestId),
        }, {
          //point
          pointTokenAnalyze: +(pointMultiweigth.tokenAnalyze).toFixed(FIXEDPOINT),
          pointRoadmap: +(pointMultiweigth.roadmap).toFixed(FIXEDPOINT),
          pointMarketing: +(pointMultiweigth.marketing).toFixed(FIXEDPOINT),
          pointPaper: +(pointMultiweigth.paper).toFixed(FIXEDPOINT),
          pointSocial: +(pointMultiweigth.social).toFixed(FIXEDPOINT),
          pointProdWeb: +(pointMultiweigth.prodWeb).toFixed(FIXEDPOINT),
          pointDevAdvisor: +(pointMultiweigth.devAdvisor).toFixed(FIXEDPOINT),
          pointUserVolume: +(pointMultiweigth.userVolume).toFixed(FIXEDPOINT),
          //percent
          percentTokenAnalyze: +(pointMultiweigthPercent.tokenAnalyze).toFixed(FIXEDPOINT),
          percentRoadmap: +(pointMultiweigthPercent.roadmap).toFixed(FIXEDPOINT),
          percentMarketing: +(pointMultiweigthPercent.marketing).toFixed(FIXEDPOINT),
          percentPaper: +(pointMultiweigthPercent.paper).toFixed(FIXEDPOINT),
          percentSocial: +(pointMultiweigthPercent.social).toFixed(FIXEDPOINT),
          percentProdWeb: +(pointMultiweigthPercent.prodWeb).toFixed(FIXEDPOINT),
          percentDevAdvisor: +(pointMultiweigthPercent.devAdvisor).toFixed(FIXEDPOINT),
          percentUserVolume: +(pointMultiweigthPercent.userVolume).toFixed(FIXEDPOINT),
          avgPoint: avgCal,
          rating: (avgCal * 8 / 100).toFixed(2),
          countVoting: countVoting,
          updatedAt: dateTime,
        })
      } else {
        const newVoteAvg: any = new VoteAvgProjectModel({
          project: ObjectId(projectId),
          votingContest: ObjectId(votingContestId),
          pointTokenAnalyze: +(pointMultiweigth.tokenAnalyze).toFixed(FIXEDPOINT),
          pointRoadmap: +(pointMultiweigth.roadmap).toFixed(FIXEDPOINT),
          pointMarketing: +(pointMultiweigth.marketing).toFixed(FIXEDPOINT),
          pointPaper: +(pointMultiweigth.paper).toFixed(FIXEDPOINT),
          pointSocial: +(pointMultiweigth.social).toFixed(FIXEDPOINT),
          pointProdWeb: +(pointMultiweigth.prodWeb).toFixed(FIXEDPOINT),
          pointDevAdvisor: +(pointMultiweigth.devAdvisor).toFixed(FIXEDPOINT),
          pointUserVolume: +(pointMultiweigth.userVolume).toFixed(FIXEDPOINT),
          //percent
          percentTokenAnalyze: +(pointMultiweigthPercent.tokenAnalyze).toFixed(FIXEDPOINT),
          percentRoadmap: +(pointMultiweigthPercent.roadmap).toFixed(FIXEDPOINT),
          percentMarketing: +(pointMultiweigthPercent.marketing).toFixed(FIXEDPOINT),
          percentPaper: +(pointMultiweigthPercent.paper).toFixed(FIXEDPOINT),
          percentSocial: +(pointMultiweigthPercent.social).toFixed(FIXEDPOINT),
          percentProdWeb: +(pointMultiweigthPercent.prodWeb).toFixed(FIXEDPOINT),
          percentDevAdvisor: +(pointMultiweigthPercent.devAdvisor).toFixed(FIXEDPOINT),
          percentUserVolume: +(pointMultiweigthPercent.userVolume).toFixed(FIXEDPOINT),
          avgPoint: avgCal,
          rating: (avgCal * 8 / 100).toFixed(2),
          countVoting: countVoting,
          createdAt: dateTime,
          updatedAt: dateTime,
        })
        await newVoteAvg.save()
      }
    }
    else {
      return 2
    }
    return 1
  } catch (error: any) {
    loggerErrorService(
      "sum points projectId: " + projectId +
      " votingContestId: " + votingContestId +
      " Error:" + (error.message ? error.message : error),
      'CAL-VOTE'
    )
    return 0
  }
}

const sumVotePointAll = async (projectId, votingContestId) => {
  try {
    const point = await voteModel.aggregate(
      [
        {
          $match: {
            project: ObjectId(projectId),
            votingContest: ObjectId(votingContestId),
          }
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "profile",
            "foreignField": "_id",
            "as": "profile"
          }
        }, {
          "$unwind": "$profile"
        },
        {
          $group:
          {
            _id: "",
            voteTokenAnalyze: { $sum: "$voteTokenAnalyze" },
            voteRoadmap: { $sum: "$voteRoadmap" },
            voteMarketing: { $sum: "$voteMarketing" },
            votePaper: { $sum: "$votePaper" },
            voteSocial: { $sum: "$voteSocial" },
            voteProdWeb: { $sum: "$voteProdWeb" },
            voteDevAdvisor: { $sum: "$voteDevAdvisor" },
            voteUserVolume: { $sum: "$voteUserVolume" },

            pointTokenAnalyze: { $sum: "$pointTokenAnalyze" },
            pointRoadmap: { $sum: "$pointRoadmap" },
            pointMarketing: { $sum: "$pointMarketing" },
            pointPaper: { $sum: "$pointPaper" },
            pointSocial: { $sum: "$pointSocial" },
            pointProdWeb: { $sum: "$pointProdWeb" },
            pointDevAdvisor: { $sum: "$pointDevAdvisor" },
            pointUserVolume: { $sum: "$pointUserVolume" },
            count: { $sum: 1 },
          }
        }
      ]
    )
    return point
  } catch (error) {
    return []
  }
}

const getWeightJudges = async (projectId, votingContestId) => {
  try {
    const weightJudges = await voteModel.aggregate(
      [
        {
          $match: {
            project: ObjectId(projectId),
            votingContest: ObjectId(votingContestId),
          }
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "profile",
            "foreignField": "_id",
            "as": "profile"
          }
        }, {
          "$unwind": "$profile"
        }, {
          "$project": {
            "_id": "$profile._id",
            "role": "$profile.role",
            "level": "$level",
            "isVerifyJudges": "$profile.isVerifyJudges",
          }
        }, {
          "$match": {
            isVerifyJudges: true
          }
        }, {
          $group:
          {
            _id: {
              role: "$role",
              level: "$level",
            },

            count: { $sum: 1 },
          }
        }
      ]
    )
    return weightJudges
  } catch (error) {
    return []
  }
}

const getWeightUser = async (projectId, votingContestId) => {
  try {
    const weightUser = await voteModel.aggregate(
      [
        {
          $match: {
            project: ObjectId(projectId),
            votingContest: ObjectId(votingContestId),
          }
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "profile",
            "foreignField": "_id",
            "as": "profile"
          }
        }, {
          "$unwind": "$profile"
        }, {
          "$project": {
            "_id": "$profile._id",
            "role": "$profile.role",
            "level": "$level",
            "isVerifyJudges": "$profile.isVerifyJudges",
          }
        }, {
          "$match": {
            isVerifyJudges: {
              $ne: true
            }
          }
        }, {
          $group:
          {
            _id: {
              role: "$role",
              level: "$level",
            },

            count: { $sum: 1 },
          }
        }
      ]
    )
    return weightUser
  } catch (error) {
    return []
  }
}

const calWeight = async (weightJudges, weightUser) => {
  try {
    let weight = {
      tokenAnalyze: 0,
      roadmap: 0,
      marketing: 0,
      paper: 0,
      social: 0,
      prodWeb: 0,
      devAdvisor: 0,
      userVolume: 0
    }
    for (let index = 0; index < weightJudges.length; index++) {
      const judges = weightJudges[index]._id;
      if (judges.role) {
        const pointVote = await getPoint(
          true,
          judges.role ? judges.role : ROLE[0],
          judges.level ? judges.level : 1,
        )
        if (pointVote) {
          weight.tokenAnalyze += +(pointVote.tokenAnalyze * weightJudges[index].count).toFixed(FIXEDPOINT)
          weight.roadmap += +(pointVote.roadmap * weightJudges[index].count).toFixed(FIXEDPOINT)
          weight.marketing += +(pointVote.marketing * weightJudges[index].count).toFixed(FIXEDPOINT)
          weight.paper += +(pointVote.paper * weightJudges[index].count).toFixed(FIXEDPOINT)
          weight.social += +(pointVote.social * weightJudges[index].count).toFixed(FIXEDPOINT)
          weight.prodWeb += +(pointVote.prodWeb * weightJudges[index].count).toFixed(FIXEDPOINT)
          weight.devAdvisor += +(pointVote.devAdvisor * weightJudges[index].count).toFixed(FIXEDPOINT)
          weight.userVolume += +(pointVote.userVolume * weightJudges[index].count).toFixed(FIXEDPOINT)
        }

      }
    }
    for (let index = 0; index < weightUser.length; index++) {
      const user = weightUser[index]._id;
      if (user.role) {
        const pointVote = await getPoint(
          false,
          user.role ? user.role : ROLE[0],
          user.level ? user.level : 1,
        )
        if (pointVote) {
          weight.tokenAnalyze += +(pointVote.tokenAnalyze * weightUser[index].count).toFixed(FIXEDPOINT)
          weight.roadmap += +(pointVote.roadmap * weightUser[index].count).toFixed(FIXEDPOINT)
          weight.marketing += +(pointVote.marketing * weightUser[index].count).toFixed(FIXEDPOINT)
          weight.paper += +(pointVote.paper * weightUser[index].count).toFixed(FIXEDPOINT)
          weight.social += +(pointVote.social * weightUser[index].count).toFixed(FIXEDPOINT)
          weight.prodWeb += +(pointVote.prodWeb * weightUser[index].count).toFixed(FIXEDPOINT)
          weight.devAdvisor += +(pointVote.devAdvisor * weightUser[index].count).toFixed(FIXEDPOINT)
          weight.userVolume += +(pointVote.userVolume * weightUser[index].count).toFixed(FIXEDPOINT)
        }
      }
    }
    weight.tokenAnalyze = +(weight.tokenAnalyze).toFixed(FIXEDPOINT)
    weight.roadmap = +(weight.roadmap).toFixed(FIXEDPOINT)
    weight.marketing = +(weight.marketing).toFixed(FIXEDPOINT)
    weight.paper = +(weight.paper).toFixed(FIXEDPOINT)
    weight.social = +(weight.social).toFixed(FIXEDPOINT)
    weight.prodWeb = +(weight.prodWeb).toFixed(FIXEDPOINT)
    weight.devAdvisor = +(weight.devAdvisor).toFixed(FIXEDPOINT)
    weight.userVolume = +(weight.userVolume).toFixed(FIXEDPOINT)
    return weight
  } catch (error: any) {
    loggerErrorService(error.message ? error.message : error, 'CAL-VOTE')
  }
}

const calPointMultiweigth = async (weight, points) => {
  return {
    tokenAnalyze: weight.tokenAnalyze ?
      (points.pointTokenAnalyze / weight.tokenAnalyze) : 0,
    roadmap: weight.roadmap ?
      points.pointRoadmap / weight.roadmap : 0,
    marketing: weight.marketing ?
      points.pointMarketing / weight.marketing : 0,
    paper: weight.paper ?
      points.pointPaper / weight.paper : 0,
    social: weight.social ?
      points.pointSocial / weight.social : 0,
    prodWeb: weight.prodWeb ?
      points.pointProdWeb / weight.prodWeb : 0,
    devAdvisor: weight.devAdvisor ?
      points.pointDevAdvisor / weight.devAdvisor : 0,
    userVolume: weight.userVolume ?
      points.pointUserVolume / weight.userVolume : 0,
  }
}

const calPointMultiweigthPercent = async (pointMultiweigth) => {
  return {
    tokenAnalyze: pointMultiweigth.tokenAnalyze ?
      pointMultiweigth.tokenAnalyze / 8 * 100 : 0,
    roadmap: pointMultiweigth.roadmap ?
      pointMultiweigth.roadmap / 8 * 100 : 0,
    marketing: pointMultiweigth.marketing ?
      pointMultiweigth.marketing / 8 * 100 : 0,
    paper: pointMultiweigth.paper ?
      pointMultiweigth.paper / 8 * 100 : 0,
    social: pointMultiweigth.social ?
      pointMultiweigth.social / 8 * 100 : 0,
    prodWeb: pointMultiweigth.prodWeb ?
      pointMultiweigth.prodWeb / 8 * 100 : 0,
    devAdvisor: pointMultiweigth.devAdvisor ?
      pointMultiweigth.devAdvisor / 8 * 100 : 0,
    userVolume: pointMultiweigth.userVolume ?
      pointMultiweigth.userVolume / 8 * 100 : 0,
  }
}

export {
  voteToVotePoint,
  sumVoteToSumVotePoint,
  calculateProject,
}