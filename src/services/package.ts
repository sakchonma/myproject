import {
  IPackageMyOwner,
  ISelectPackageContest
} from "../types/package"
import Package from "../models/package"
import {
  PERCENT_REWARD
} from "../consts/package"
import PackagePurchase from "../models/packagePurchase"
import ProfileModel from "../models/profile"
import { setPackage } from "../utils/package"
import mongoose, { model } from "mongoose"
const ObjectId = mongoose.Types.ObjectId
const FIXEDPERCENT = 2

const getPackage = async () => {
  try {
    // Find package in DB which is active then return
    const packageData = await Package.find({
      "active": true
    }, {
      _id: 1,
      type: 1,
      title: 1,
      price: 1,
      isFree: 1,
      description: 1,
      limitMarketingPromote: 1,
      isDownload: 1,
      isViewChart: 1,
      isOpenApi: 1,
      createdAt: 1,
      updatedAt: 1
    }).sort('title')
    if (!packageData) {
      throw `Data not found`
    }
    return {
      count: packageData.length,
      data: packageData.length > 0 ? await setPackage(packageData) : []
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const selectPackageContest = async (data: ISelectPackageContest) => {
  try {
    const {
      packageId,
      projectId,
      contestId,
      price,
      profileId
    } = data

    // Separate price into percent according to PERCENT_REWARD settings
    const dateTime = new Date().getTime()
    const percentStake = price * PERCENT_REWARD.STAKE
    const percentVote = price * PERCENT_REWARD.VOTE
    const percentComment = price * PERCENT_REWARD.COMMENT
    const percentFree = price * PERCENT_REWARD.FREE
    const percentMarketing = price * PERCENT_REWARD.MARKETING
    const percentGas = price * PERCENT_REWARD.GAS

    // Create new PackagePurchase model then save to DB
    const newSelectPackagePurchase: any = new PackagePurchase({
      package: packageId,
      project: projectId,
      profile: profileId,
      contest: contestId,
      price: price,
      tokenStake: +percentStake.toFixed(FIXEDPERCENT),
      tokenVote: +percentVote.toFixed(FIXEDPERCENT),
      tokenComment: +percentComment.toFixed(FIXEDPERCENT),
      tokenFree: +percentFree.toFixed(FIXEDPERCENT),
      tokenMarketing: +percentMarketing.toFixed(FIXEDPERCENT),
      tokenGas: +percentGas.toFixed(FIXEDPERCENT),
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newSelectPackagePurchase.save()
    return newSelectPackagePurchase

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const packageMyOwner = async (data: IPackageMyOwner) => {
  try {
    // Find package that request user has owned by projectId and get all detail package
    const result = await ProfileModel.aggregate(
      [
        {
          $match: {
            address: data.address,
          }
        },
        {
          "$lookup":
          {
            "from": "packagepurchases",
            "localField": "_id",
            "foreignField": "profile",
            "as": "packagepurchase"
          }
        }, {
          "$unwind": "$packagepurchase"
        }, {
          $project:
          {
            "_id": "$packagepurchase._id",
            "package": "$packagepurchase.package",
            "project": "$packagepurchase.project",

          }
        }, {
          $match: {
            project: ObjectId(data.projectId.toString())
          }
        }, {
          "$lookup":
          {
            "from": "packages",
            "localField": "package",
            "foreignField": "_id",
            "as": "packageDetail"
          }
        }, {
          "$unwind": "$packageDetail"
        }, {
          "$lookup":
          {
            "from": "votingcontests",
            "localField": "project",
            "foreignField": "project",
            "as": "contests"
          }
        }, {
          "$unwind": "$contests"
        }, {
          $project:
          {
            "_id": 1,
            "package": 1,
            "project": 1,
            "type": "$packageDetail.type",
            "title": "$packageDetail.title",
            "price": "$packageDetail.price",
            "description": "$packageDetail.description",
            "limitBanner": "$packageDetail.limitBanner",
            "limitComment": "$packageDetail.limitComment",
            "limitVote": "$packageDetail.limitVote",
            "limitMarketingPromote": "$packageDetail.limitMarketingPromote",
            "isDownload": "$packageDetail.isDownload",
            "isViewChart": "$packageDetail.isViewChart",
            "isOpenApi": "$packageDetail.isOpenApi",
            "startTimeAt": {
              "$toLong": "$contests.startTimeAt"
            },
            "endTimeAt": {
              "$toLong": "$contests.endTimeAt"
            },
            "active": "$contests.active"
          }
        }
      ]
    )

    return {
      data: result
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  getPackage,
  selectPackageContest,
  packageMyOwner
}