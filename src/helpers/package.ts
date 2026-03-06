import PackagePurchase from "../models/packagePurchase"
import mongoose from "mongoose"
import {findAndLockNextJob} from "agenda/dist/agenda/find-and-lock-next-job"

const ObjectId = mongoose.Types.ObjectId

const packagePurchaseFindContestAndPackageBuildJoin = (projectId: string) => {
  const dateTime = new Date().getTime()
  return [
    {
      $match: {
        project: ObjectId(projectId),
        active: true
      }
    }, {
      "$lookup":
      {
        "from": "votingcontests",
        "localField": "contest",
        "foreignField": "_id",
        "as": "contests"
      }
    }, {
      "$unwind": "$contests"
    }, {
      "$lookup":
      {
        "from": "packages",
        "localField": "package",
        "foreignField": "_id",
        "as": "package"
      }
    }, {
      "$unwind": "$package"
    },
    {
      $project:
      {
        _id: 1,
        project: 1,
        profile: 1,
        package: 1,
        contest: 1,
        isDownload: "$package.isDownload",
        isViewChart: "$package.isViewChart",
        isOpenApi: "$package.isOpenApi",
        startTimeAt: "$contests.startTimeAt",
        endTimeAt: "$contests.endTimeAt"
      }
    }, {
      "$match": {
        endTimeAt: {
          $gte: new Date(+dateTime)
        }
      }
    },
    {
      $project:
      {
        _id: 1,
        project: 1,
        profile: 1,
        package: 1,
        contest: 1,
        isDownload: "$package.isDownload",
        isViewChart: "$package.isViewChart",
        isOpenApi: "$package.isOpenApi",
        startTimeAt: "$contests.startTimeAt",
        endTimeAt: "$contests.endTimeAt"
      }
    },
  ]
}

const packagePurchaseFindContestEndAyBuildJoin = (packageId: string) => {
  const dateTime = new Date().getTime()
  return [
    {
      $match: {
        package: ObjectId(packageId),
        active: true
      }
    }, {
      "$lookup":
        {
          "from": "votingcontests",
          "localField": "contest",
          "foreignField": "_id",
          "as": "contests"
        }
    }, {
      "$unwind": "$contests"
    }, {
      $project:
        {
          _id: 1,
          project: 1,
          profile: 1,
          package: 1,
          contest: 1,
          startTimeAt: "$contests.startTimeAt",
          endTimeAt: "$contests.endTimeAt"
        }
    }, {
      "$match": {
        endTimeAt: {
          $gte: new Date(+dateTime)
        }
      }
    },
    {
      $project:
        {
          _id: 1,
          project: 1,
          profile: 1,
          package: 1,
          contest: 1,
          startTimeAt: "$contests.startTimeAt",
          endTimeAt: "$contests.endTimeAt"
        }
    },
  ]
}

const checkPackageCanBeDone = async (projectId: string) => {
  try {
    if (!projectId) {
      throw `Package ID not found!`
    }

    const packagePurchaseFindInfo = await PackagePurchase
      .aggregate(packagePurchaseFindContestAndPackageBuildJoin(projectId))

    if (packagePurchaseFindInfo.length < 1) {
      throw `Not found data!`
    }
    let status = {
      isViewChart: false,
      isDownload: false,
      isOpenApi: false
    }

    for (let i = 0; i < packagePurchaseFindInfo.length; i++) {
      if (packagePurchaseFindInfo[i].isViewChart == true) {
        status.isViewChart = true
      }
      if (packagePurchaseFindInfo[i].isDownload == true) {
        status.isDownload = true
      }
      if (packagePurchaseFindInfo[i].isOpenApi == true) {
        status.isOpenApi = true
      }
    }
    return status

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const checkPackagePermissions = async (projectId: string) => {
  try {
    if (!projectId) {
      throw `Project ID not found!`
    }

    const packagePurchaseFindInfo = await PackagePurchase
      .aggregate(packagePurchaseFindContestAndPackageBuildJoin(projectId))

    let status = {
      isViewChart: false,
      isDownload: false,
      isOpenApi: false
    }

    if (packagePurchaseFindInfo.length < 1) {
      return status
    }

    for (let i = 0; i < packagePurchaseFindInfo.length; i++) {
      if (packagePurchaseFindInfo[i].isViewChart == true) {
        status.isViewChart = true
      }
      if (packagePurchaseFindInfo[i].isDownload == true) {
        status.isDownload = true
      }
      if (packagePurchaseFindInfo[i].isOpenApi == true) {
        status.isOpenApi = true
      }
    }
    return status

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const checkIsUsagePackage = async (packageId: string) => {
  try {
    if (!packageId) {
      throw `Package id not null!`
    }
    const packagePurchaseFindInfo = await PackagePurchase
      .aggregate(packagePurchaseFindContestEndAyBuildJoin(packageId))
    let isUsage = true
    if(packagePurchaseFindInfo.length < 1) {
      isUsage = false
    }
    return isUsage

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const packagePurchasedcanView = (profile: string) => {
  const dateTime = new Date().getTime()
  return [
    {
      $match: {
        profile: ObjectId(profile),
        active: true
      }
    }, {
      "$lookup":
      {
        "from": "votingcontests",
        "localField": "contest",
        "foreignField": "_id",
        "as": "contests"
      }
    }, {
      "$unwind": "$contests"
    }, {
      "$lookup":
      {
        "from": "packages",
        "localField": "package",
        "foreignField": "_id",
        "as": "package"
      }
    }, {
      "$unwind": "$package"
    },
    {
      $project:
      {
        _id: 1,
        project: 1,
        profile: 1,
        package: 1,
        contest: 1,
        isDownload: "$package.isDownload",
        isViewChart: "$package.isViewChart",
        isOpenApi: "$package.isOpenApi",
        startTimeAt: "$contests.startTimeAt",
        endTimeAt: "$contests.endTimeAt"
      }
    }, {
      "$match": {
        endTimeAt: {
          $gte: new Date(+dateTime)
        }
      }
    },
    {
      $project:
      {
        _id: 1,
        project: 1,
        profile: 1,
        package: 1,
        contest: 1,
        isDownload: "$package.isDownload",
        isViewChart: "$package.isViewChart",
        isOpenApi: "$package.isOpenApi",
        startTimeAt: "$contests.startTimeAt",
        endTimeAt: "$contests.endTimeAt"
      }
    },
  ]
}
const checkPackageCanView = async (profile) => {
  try {
    const packagePurchaseFindInfo = await PackagePurchase
      .aggregate(packagePurchasedcanView(profile))

    let status = {
      isViewChart: false,
      isDownload: false,
      isOpenApi: false
    }

    if (packagePurchaseFindInfo.length < 1) {
      return status
    }
    for (let i = 0; i < packagePurchaseFindInfo.length; i++) {
      if (packagePurchaseFindInfo[i].isViewChart == true) {
        status.isViewChart = true
      }
      if (packagePurchaseFindInfo[i].isDownload == true) {
        status.isDownload = true
      }
      if (packagePurchaseFindInfo[i].isOpenApi == true) {
        status.isOpenApi = true
      }
    }
    return status

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  checkPackageCanBeDone,
  checkPackagePermissions,
  checkIsUsagePackage,
  checkPackageCanView
}