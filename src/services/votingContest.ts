import VotingContestModel from "../models/votingContest"
import ProfileModel from "../models/profile"
import ProjectModel from "../models/project"
import Package from "../models/package"
import {
  IVotingContestPull,
  IProjectByIdAndProfile,
  IDeleteVotingContestById,
  IVotingContest,
  IVotingContestByAddressOwner,
  IVotingContestByProjectId,
  IQueryProject,
  IQueryByAddress
} from "../types/votingContest"
import {
  MAXDAYVOTING_CONFIG,
  TYPE_CONTEST
} from "../consts/votingContest"
import {
  selectPackageContest
} from "../services/package"
import {
  PACKAGE
} from "../consts/package"
import {
  setVotingContestResponse,
  setVotingContestResponseProduct
} from "../utils/votingContest"
import {
  approvePackage
} from "../helpers/contract/package"
import {
  validatePackage
} from "../helpers/validateFunctionError"
import mongoose from "mongoose"
import PackagePurchase from "../models/packagePurchase";
import VoteModel from "../models/vote";
import { voteBuildJoin, voteCountBuildJoin } from "./vote";
import CryptoJS from "crypto-js"
import e from "express"

const ObjectId = mongoose.Types.ObjectId

const checkAddress = async (data: IVotingContestPull) => {
  // Find Profile by address and check if no profile thow message
  const profileData = await ProfileModel.findOne({ address: data.address })
  if (!profileData) {
    throw `User with public address is not found`
  }
  return profileData
}

const checkProjectByIdAndProfile = async (data: IProjectByIdAndProfile) => {
  // Find ProjectInfo by projectId,profileId and check if no projectInfo thow message
  const projectInfo = await ProjectModel.findOne({
    _id: data.projectId,
    profile: data.profileId
  })
  if (!projectInfo) {
    throw `Project is not found`
  }
  return projectInfo
}

const checkVotingContestTypeMax = (checkVotingContest) => {
  // Check project length must not greater MAX settings set isUpdate = true(can be update)
  // DAY_LIMIT: 0,
  // WEEK_LIMIT: 24,
  // MONTH_LIMIT: 50,
  // THREEMONTH_LIMIT: 90
  let isUpdate = false
  switch (checkVotingContest.type) {
    case PACKAGE[0]: {
      if (checkVotingContest.project.length < MAXDAYVOTING_CONFIG.DAY_LIMIT) {
        isUpdate = true
      }
      return isUpdate
    }
    case PACKAGE[1]: {
      if (checkVotingContest.project.length < MAXDAYVOTING_CONFIG.WEEK_LIMIT) {
        isUpdate = true
      }
      return isUpdate
    }
    case PACKAGE[2]: {
      if (checkVotingContest.project.length < MAXDAYVOTING_CONFIG.MONTH_LIMIT) {
        isUpdate = true
      }
      return isUpdate
    }
    case PACKAGE[3]: {
      if (checkVotingContest.project.length < MAXDAYVOTING_CONFIG.THREEMONTH_LIMIT) {
        isUpdate = true
      }
      return isUpdate
    }
    default: {
      if (checkVotingContest.project.length < MAXDAYVOTING_CONFIG) {
        isUpdate = true
      }
      return isUpdate
    }
  }
}

const addProjectToVotingContest = async (data: IVotingContestPull) => {
  try {
    const {
      packageId,
      projectId,
      votingContestId,
      address
    } = data

    // Find Profile by address and check if no profile thow message
    const profileData = await checkAddress({
      address: address
    })

    // Find ProjectInfo by projectId,profileId and check if no projectInfo thow message
    const projectIdAndProfile = await checkProjectByIdAndProfile({
      profileId: profileData._id,
      projectId: projectId
    })
    if (!projectIdAndProfile) {
      throw `Not found my project!`
    }

    // Find votingContestInfo by _id,project and check if duplicate project in same contest thow message
    const votingContestInfo = await VotingContestModel.findOne({
      _id: votingContestId,
      project: { $ne: projectId },
      package: packageId
    })
    if (!votingContestInfo) {
      throw `Cannot add project to voting contest`
    }

    // Find PackageInfo by _id,type,active and check if no packageInfo thow message
    const packageInfo = await Package.findOne({
      _id: packageId,
      type: votingContestInfo.type,
      active: true
    })
    if (!packageInfo) {
      throw `Not found package data!!`
    }

    // Check project length must not greater MAX settings set isUpdate = true(can be update)
    const isUpdate = checkVotingContestTypeMax(votingContestInfo)
    if (!isUpdate) {
      throw `Cannot add project to voting contest`
    }

    // If isUpdate push request project into VotingContest
    const dateTime = new Date().getTime()
    let statusPush = false
    if (isUpdate === true) {
      await VotingContestModel.findByIdAndUpdate({
        _id: votingContestId
      }, {
        $push: {
          project: projectId
        },
        updatedAt: dateTime
      })
      statusPush = true
    }
    // Create new PackagePurchase model then save to DB (Buy package)
    const packagePurchase = await selectPackageContest({
      packageId: packageId,
      projectId: projectId,
      contestId: votingContestId,
      price: packageInfo.price,
      profileId: profileData._id
    })

    // Check if cannot buy package thow message
    if (!packagePurchase || packagePurchase.package == null) {
      throw `Cannot add package contest to package purchase`
    }

    // Generate apiKey for using openApi
    const apiKey = encodeURIComponent(CryptoJS.AES.encrypt(`${packagePurchase._id}`, process.env.HASH_KEY_CLAIM)).toString()
    await PackagePurchase.findByIdAndUpdate({
      _id: packagePurchase._id
    }, {
      apiKey: apiKey
    })

    // Set address for smart contract check case package free or not
    let setAddress
    if (packageInfo.isFree === true) {
      setAddress = process.env.ADDRESS_UPO_PAY
    } else {
      setAddress = address
    }

    // Connect to smart contract to buy package
    if (process.env.PACKAGE_ADDRESS != "") {
      const approvePackageSmartContract: any = await approvePackage(
        packageId.toString(),
        votingContestId.toString(),
        projectId.toString(),
        setAddress
      )
      // if smart contract has an error pull(delete) project from this votingContestId
      if (approvePackageSmartContract) {
        if (approvePackageSmartContract.status !== true) {
          await VotingContestModel.findByIdAndUpdate({
            _id: votingContestId
          }, {
            $pull: {
              project: projectId
            },
            updatedAt: dateTime
          })
          await PackagePurchase.deleteOne({ _id: packagePurchase._id })
          await validatePackage(approvePackageSmartContract.message)
        }
      } else {
        await VotingContestModel.findByIdAndUpdate({
          _id: votingContestId
        }, {
          $pull: {
            project: projectId
          },
          updatedAt: dateTime
        })
        await PackagePurchase.deleteOne({ _id: packagePurchase._id })
        throw `Smart contract ERROR!`
      }
    }
    // return data if buy package success
    return {
      data: {
        _id: votingContestId,
        address: address,
        projectId: projectId,
        statusPush: statusPush,
        message: "Add project and Selected package voting contest succeed"
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteProjectToVotingContest = async (data: IVotingContestPull) => {
  try {
    // Find Profile by address and check if no profile thow message
    const profileData = await checkAddress({ address: data.address })

    // Find ProjectInfo by projectId,profileId and check if no projectInfo thow message
    const projectIdAndProfile = await checkProjectByIdAndProfile({
      profileId: profileData._id,
      projectId: data.projectId
    })

    // Find votingContestInfo by _id,project and check if no project contest thow message
    const votingContestInfo = await VotingContestModel.findOne({
      _id: data.votingContestId,
      project: data.projectId
    })

    if (!votingContestInfo) {
      throw `Voting contest or Project inside is not found`
    }

    // Pull(delete) project from this votingContestId
    const upDateVotingContest = await deleteVotingContestById({
      projectIdAndProfile: projectIdAndProfile,
      data: data
    })

    return upDateVotingContest

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteVotingContestById = async (datas: IDeleteVotingContestById) => {
  try {
    // Pull(delete) project from this votingContestId
    const dateTime = new Date().getTime()
    await VotingContestModel.findByIdAndUpdate({
      _id: datas.data.votingContestId
    }, {
      $pull: {
        project: datas.data.projectId
      },
      updatedAt: dateTime
    })
    return {
      data: {
        _id: datas.data.votingContestId,
        address: datas.data.address,
        projectId: datas.data.projectId,
        statusPull: true,
        message: "Delete project succeed"
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const votingContestList = async (data: IVotingContest) => {
  try {
    // Find VotingContest which match request type,active and has no projectId in VotingContest
    let sort = '-startTimeAt'
    const typeCheck: string[] = TYPE_CONTEST
    const dateTime = new Date()
    if (data.type && typeCheck.includes(data.type)) {
      const result = await VotingContestModel.aggregate(
        [
          {
            $match: {
              type: data.type,
              active: true,
              project: {
                $ne: ObjectId(data.project)
              },
              endTimeAt: {
                $gte: dateTime
              }
            }
          },
          {
            $project:
            {
              "_id": 1,
              "project": 1,
              "startTimeAt": 1,
              "endTimeAt": 1,
              "active": 1,
              "type": 1
            }
          }
        ]
      )
        .sort(sort)
      return {
        data: result.length > 0 ? await setVotingContestResponse(result) : [],
      }
    }
    // if type is wrong thow message
    else {
      throw "Type is wrong"
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const votingContestByProjectId = async (data: IVotingContestByProjectId) => {
  try {
    // Declare query page sort limit skip
    let query: IQueryProject = {}
    let page = 0
    let sort = '-createdAt'
    if (
      data &&
      data.projectId
    ) {
      query.project = data.projectId
    }
    query.active = true
    query.startTimeAt = { $lte: new Date().getTime() }
    query.endTimeAt = { $gte: new Date().getTime() }

    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await VotingContestModel.countDocuments(query)

    // if count < skip return empty array
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    // find VotingContest then return List
    const result = await VotingContestModel
      .find(query)
      .populate({
        path: 'project',
        match: {
          _id: data.projectId
        },
        select: "_id"
      })
      .skip(skip)
      .limit(limit)
      .sort(sort)
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setVotingContestResponseProduct(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const votingContestByAddressCountBuildJoin = (query: object) => {
  // Query Count profile lookup projects and votingcontests
  return [
    {
      $match: query
    }, {
      "$lookup":
      {
        "from": "projects",
        "localField": "_id",
        "foreignField": "profile",
        "as": "project"
      }
    }, {
      "$unwind": "$project"
    },
    {
      $project:
      {
        "_id": "$project._id",
      }
    }, {
      "$lookup":
      {
        "from": "votingcontests",
        "localField": "_id",
        "foreignField": "project",
        "as": "contest"
      }
    }, {
      "$unwind": "$contest"
    }, {
      $count: "total"
    }
  ]
}

const votingContestByAddressBuildJoin = (query: object) => {
  // Query profile lookup projects and votingcontests
  return [
    {
      $match: query
    }, {
      "$lookup":
      {
        "from": "projects",
        "localField": "_id",
        "foreignField": "profile",
        "as": "project"
      }
    }, {
      "$unwind": "$project"
    },
    {
      $project:
      {
        "_id": "$project._id",
      }
    }, {
      "$lookup":
      {
        "from": "votingcontests",
        "localField": "_id",
        "foreignField": "project",
        "as": "contest"
      }
    }, {
      "$unwind": "$contest"
    }, {
      $project:
      {
        "_id": "$contest._id",
        "project": "$contest.project",
        "startTimeAt": { "$toLong": "$contest.startTimeAt" },
        "endTimeAt": { "$toLong": "$contest.endTimeAt" },
        "active": "$contest.active",
        "type": "$contest.type"
      }
    }
  ]
}

const votingContestByAddressOwner = async (data: IVotingContestByAddressOwner) => {
  try {
    // Declare query page sort limit skip
    let query: IQueryByAddress = {}
    let page = 0
    let sort = '-createdAt'
    if (
      data &&
      data.address
    ) {
      query.address = data.address
    }

    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Find profile lookup projects and votingcontests
    let result: string[] = [], count: number = 0;
    [result, count] = await Promise.all([
      ProfileModel
        .aggregate(votingContestByAddressBuildJoin(query))
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      ProfileModel.aggregate(votingContestByAddressCountBuildJoin(query)).exec(),
    ]);

    const total = (count == 0) ? 0 : count[0].total

    return {
      count: total,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  addProjectToVotingContest,
  deleteProjectToVotingContest,
  votingContestList,
  votingContestByProjectId,
  votingContestByAddressOwner
}