import Project from "../models/project"
import ProfileModel from "../models/profile"
import Vote from "../models/vote"
import VoteModel from "../models/vote"
import VoteAvgProject from "../models/voteAvgProject"
import {
  IGetVoteProject,
  IListUser,
  IVoteCreat
} from "../types/vote"
import {
  voteToVotePoint
} from "../helpers/vote"
import {
  PROJECTTEMP_CONFIG
} from "../consts/project"
import mongoose from "mongoose"
import {
  voteForContestEntry,
  getVoteInfo
} from "../helpers/contract/vote"
import { validateVoting } from "../helpers/validateFunctionError"

const ObjectId = mongoose.Types.ObjectId

const createVote = async (data: IVoteCreat) => {
  try {
    const {
      votingContestId,
      projectId,
      address,
      tokenAnalyze,
      roadmap,
      marketing,
      paper,
      social,
      prodWeb,
      devAdvisor,
      userVolume,
    } = data
    // Find Profile by address and check if no profile thow message
    const profileData = await ProfileModel.findOne({ address: address })
    const dateTime = new Date().getTime()
    if (!profileData) {
      throw `User with public address is not found`
    }

    // Find Project by projectId and check if no projectId thow message
    const projectData = await Project.findById(projectId)
    if (!projectData) {
      throw `Project with public project is not found`
    }

    // Find Project by votingContest,project,address and check if already have voteData thow message
    const voteData = await VoteModel.findOne({
      votingContest: votingContestId,
      project: projectId,
      address: address
    })
    if (voteData) {
      throw `This user has already voted.`
    }
    // Sum all points and check if sum more than 60 thow message
    const sumVote = tokenAnalyze + roadmap + marketing + paper + social + prodWeb + devAdvisor + userVolume;
    if (sumVote > 60) {
      throw `Sum vote more than 60`
    }

    // Connect to smart contract to create Vote
    const scores: any = [tokenAnalyze, roadmap, marketing, paper, social, prodWeb, devAdvisor, userVolume]
    let voteInfo: any = null
    if (process.env.VOTE_ADDRESS != "") {
      const voteForContestEntryContact: any = await voteForContestEntry(
        votingContestId.toString(),
        projectId.toString(),
        address.toString(),
        scores
      )
      if (voteForContestEntryContact) {
        if (voteForContestEntryContact.status !== true) {
          await validateVoting(voteForContestEntryContact.message)
        }
      } else {
        throw `Smart contract ERROR!!`
      }
      voteInfo = await getVoteInfo(
        votingContestId.toString(),
        projectId.toString(),
        address.toString(),
      )
    }

    // Create Vote model then save to DB and return saved data
    const newVote: any = new Vote({
      votingContest: votingContestId,
      project: projectId,
      address: address,
      profile: profileData._id,
      voteTokenAnalyze: tokenAnalyze,
      voteRoadmap: roadmap,
      voteMarketing: marketing,
      votePaper: paper,
      voteSocial: social,
      voteProdWeb: prodWeb,
      voteDevAdvisor: devAdvisor,
      voteUserVolume: userVolume,
      numberVote: voteInfo ? +voteInfo.voteId : -1,
      //point
      level: profileData.level,
      avgVote: +(sumVote / 8).toFixed(4),
      active: true,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newVote.save()
    await voteToVotePoint(newVote)
    return {
      data: {
        votingContest: newVote.votingContest,
        numberVote: newVote.numberVote,
        project: newVote.project,
        voteTokenAnalyze: newVote.voteTokenAnalyze,
        voteRoadmap: newVote.voteRoadmap,
        voteMarketing: newVote.voteMarketing,
        votePaper: newVote.votePaper,
        voteSocial: newVote.voteSocial,
        voteProdWeb: newVote.voteProdWeb,
        voteDevAdvisor: newVote.voteDevAdvisor,
        voteUserVolume: newVote.voteUserVolume,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getVoteProjectAnalytics = async (data: IGetVoteProject) => {
  try {
    const {
      projectId
    } = data
    // Find Project by projectId and check if no projectId thow message
    const projectData = await Project.findById(projectId)
    if (!projectData) {
      throw `Project with public project is not found`
    }

    // Find VoteAvg by projectId and check if no VoteAvg thow message
    const voteAvgProjectData = await VoteAvgProject.findOne({
      project: projectId
    })
    if (!voteAvgProjectData) {
      throw `Vote AVG project is not found`
    }

    // Return VoteAvg data by projectId
    return {
      data: {
        projectName: projectData.name,
        avgPoint: voteAvgProjectData.avgPoint,
        percentDevAdvisor: voteAvgProjectData.percentDevAdvisor,
        percentMarketing: voteAvgProjectData.percentMarketing,
        percentPaper: voteAvgProjectData.percentPaper,
        percentProdWeb: voteAvgProjectData.percentProdWeb,
        percentRoadmap: voteAvgProjectData.percentRoadmap,
        percentSocial: voteAvgProjectData.percentSocial,
        percentTokenAnalyze: voteAvgProjectData.percentTokenAnalyze,
        percentUserVolume: voteAvgProjectData.percentUserVolume,
        pointDevAdvisor: voteAvgProjectData.pointDevAdvisor,
        pointMarketing: voteAvgProjectData.pointMarketing,
        pointPaper: voteAvgProjectData.pointPaper,
        pointProdWeb: voteAvgProjectData.pointProdWeb,
        pointRoadmap: voteAvgProjectData.pointRoadmap,
        pointSocial: voteAvgProjectData.pointSocial,
        pointTokenAnalyze: voteAvgProjectData.pointTokenAnalyze,
        pointUserVolume: voteAvgProjectData.pointUserVolume,
        numberVote: voteAvgProjectData.numberVote
      }
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const voteBuildJoin = (project: string, isVerifyJudges: any) => {
  // Find Vote data in case isVerifyJudges == true lookup profiles and project
  if (isVerifyJudges == true) {
    return [
      {
        $match: {
          project: ObjectId(project)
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
          "_id": 0,
          "isVerifyJudges": "$profile.isVerifyJudges",
          "project": 1,
          "avgVote": 1,
          "voteDevAdvisor": 1,
          "voteMarketing": 1,
          "votePaper": 1,
          "voteProdWeb": 1,
          "voteRoadmap": 1,
          "voteSocial": 1,
          "voteTokenAnalyze": 1,
          "voteUserVolume": 1,
          "createdAt": { "$toLong": '$createdAt' },
          "numberVote": 1,
          "profile": {
            "name": 1,
            "address": 1,
            "image": 1,
            "role": 1
          },
        }
      },
      {
        "$match": {
          isVerifyJudges: isVerifyJudges
        }
      }
    ]
  }
  // Find Vote data in case isVerifyJudges == false lookup profiles and project˝
  else if (isVerifyJudges == false) {
    return [
      {
        $match: {
          project: ObjectId(project)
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
          "_id": 0,
          "isVerifyJudges": "$profile.isVerifyJudges",
          "project": 1,
          "avgVote": 1,
          "voteDevAdvisor": 1,
          "voteMarketing": 1,
          "votePaper": 1,
          "voteProdWeb": 1,
          "voteRoadmap": 1,
          "voteSocial": 1,
          "voteTokenAnalyze": 1,
          "voteUserVolume": 1,
          "numberVote": 1,
          "createdAt": { "$toLong": '$createdAt' },
          "profile": {
            "name": 1,
            "address": 1,
            "image": 1,
            "role": 1,
            "email": 1
          },
        }
      },
      {
        "$match": {
          isVerifyJudges: {
            $ne: true
          }
        }
      }
    ]
  }
  // Find Vote data in case isVerifyJudges == null lookup profiles and project˝
  else {
    return [
      {
        $match: {
          project: ObjectId(project)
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
          "_id": 0,
          "avgVote": 1,
          "project": 1,
          "voteDevAdvisor": 1,
          "voteMarketing": 1,
          "votePaper": 1,
          "voteProdWeb": 1,
          "voteRoadmap": 1,
          "voteSocial": 1,
          "voteTokenAnalyze": 1,
          "voteUserVolume": 1,
          "numberVote": 1,
          "createdAt": { "$toLong": '$createdAt' },
          "profile": {
            "name": 1,
            "address": 1,
            "image": 1,
            "role": 1,
            "email": 1
          }
        }
      }
    ]
  }
}

const voteCountBuildJoin = (project: string, isVerifyJudges: any) => {
  // Find Count of Vote data in case isVerifyJudges == true
  if (isVerifyJudges == true) {
    return [
      {
        $match: {
          project: ObjectId(project)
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
        "$match": {
          isVerifyJudges: isVerifyJudges
        }
      }, {
        $count: "total"
      }
    ]
  }
  // Find Count of Vote data in case isVerifyJudges == false
  else if (isVerifyJudges == false) {
    return [
      {
        $match: {
          project: ObjectId(project)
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
        "$match": {
          isVerifyJudges: {
            $ne: true
          }
        }
      }, {
        $count: "total"
      }
    ]
  }
  // Find Count of Vote data in case isVerifyJudges == null
  else {
    return [
      {
        $match: {
          project: ObjectId(project)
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
        $count: "total"
      }
    ]
  }
}

const listUserProject = async (data: IListUser) => {
  const {
    userType,
    page,
    limit,
    project
  } = data
  // Find Project by projectId and check if no projectId thow message
  const projectData = await Project.findById(project)
  if (!projectData) {
    throw `Project with public project is not found`
  }

  // Check userType and set isVerifyJudges [true,false]
  let isVerifyJudges;
  if (userType === "user") {
    isVerifyJudges = false;
  } else if (userType === "judges") {
    isVerifyJudges = true;
  } else {
    isVerifyJudges = null;
  }

  // Find Vote data by project then return
  const sort = '-createdAt'
  const skip = page <= 1 ? 0 : ((page - 1) * limit)
  let result: string[] = [], countValue: number = 0;
  [result, countValue] = await Promise.all([
    VoteModel
      .aggregate(voteBuildJoin(project, isVerifyJudges))
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .exec(),
    VoteModel.aggregate(voteCountBuildJoin(project, isVerifyJudges)).exec(),
  ]);

  const total = (countValue == 0) ? 0 : countValue[0].total
  return {
    count: total,
    current: page <= 1 ? 1 : page,
    limit: limit,
    data: result
  }
}

export {
  createVote,
  getVoteProjectAnalytics,
  listUserProject,
  voteBuildJoin,
  voteCountBuildJoin
}