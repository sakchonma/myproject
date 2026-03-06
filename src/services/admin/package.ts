import Package from "../../models/package"
import {
  ICreatePackage,
  IDeletePackage,
  IGetPackageList,
  IPaginatePackageList,
  IUpdatePackage,
  IUpdatePackageTemp,
  IUpdateStatusPackage
} from "../../types/packageList"
import { checkPackage } from "../../utils/package"
import {
  setPackageList
} from "../../utils/package"
import {
  createPackageInContact,
  updatePackageInContract
} from "../../helpers/contract/package"
import {
  BASE_REWARD,
  PERCENT_REWARD
} from "../../consts/package"
import { validatePackage } from "../../helpers/validateFunctionError"
import { checkIsUsagePackage } from "../../helpers/package"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createPackage = async (data: ICreatePackage) => {
  try {
    const {
      type,
      title,
      description,
      price,
      limitBanner,
      isFree,
      limitMarketingPromote,
      isDownload,
      isViewChart,
      isOpenApi
    } = data
    // Check package type matchs with constant ["1d", "7d", "1m", "3m"]
    if (!await checkPackage(type)) {
      throw `Package type is wrong`
    }

    const dateTime = new Date().getTime()

    // Separate price into percent according to PERCENT_REWARD settings
    let percentStake = price * PERCENT_REWARD.STAKE
    let percentVote = price * PERCENT_REWARD.VOTE
    let percentComment = price * PERCENT_REWARD.COMMENT
    let percentFree = price * PERCENT_REWARD.FREE
    let percentMarketing = price * PERCENT_REWARD.MARKETING
    let percentGas = price * PERCENT_REWARD.GAS
    const baseRewardPerVot = (percentVote) / BASE_REWARD.VOTE_MAX
    const baseRewardPerComment = (percentComment) / BASE_REWARD.VOTE_MAX

    // Round to integer and check sum if rounded up percentVote - 1 if rounded down percentVote + 1
    percentVote = +percentVote.toFixed(0)
    percentStake = +percentStake.toFixed(0)
    percentMarketing = +percentMarketing.toFixed(0)
    percentComment = +percentComment.toFixed(0)
    percentGas = +percentGas.toFixed(0)
    percentFree = +percentFree.toFixed(0)

    let sumAll = percentStake + percentVote + percentComment + percentFree + percentMarketing + percentGas
    let sumPrice = 0
    if (sumAll > price) {
      sumPrice = sumAll - price
      sumAll = sumAll - sumPrice
      percentVote = percentVote - 1
    } else if (sumAll < price) {
      sumPrice = price - sumAll
      sumAll = sumAll + sumPrice
      percentVote = percentVote + 1
    }

    if (sumAll !== price) {
      throw `Sum price wrong!`
    }

    // Create new package model to save to DB
    const newCreatePackage: any = new Package({
      type: type,
      title: title,
      price: price,
      isFree: isFree ? isFree : false,
      description: description,
      limitBanner: limitBanner,
      tokenStake: +percentStake,
      tokenVote: +percentVote,
      tokenComment: +percentComment,
      tokenFree: +percentFree,
      tokenMarketing: +percentMarketing,
      tokenGas: +percentGas,
      rewardPerVot: +baseRewardPerVot,
      rewardPerComment: +baseRewardPerComment,
      limitMarketingPromote: limitMarketingPromote ? limitMarketingPromote : false,
      isDownload: isDownload ? isDownload : false,
      isViewChart: isViewChart ? isViewChart : false,
      isOpenApi: isOpenApi ? isOpenApi : false,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newCreatePackage.save()

    // Connect to smart contract
    if (process.env.PACKAGE_ADDRESS != "") {
      const adminPortion = percentFree + percentMarketing + percentGas
      const createPackageContract: any = await createPackageInContact(
        newCreatePackage._id.toString(),
        +percentVote,
        +percentComment,
        +percentStake,
        +adminPortion,
        +baseRewardPerVot,
        +baseRewardPerComment
      )
      if (createPackageContract) {
        if (createPackageContract.status !== true) {
          await Package.deleteOne({ _id: newCreatePackage._id })
          await validatePackage(createPackageContract.message)
        }
      } else {
        await Package.deleteOne({ _id: newCreatePackage._id })
        throw `Smart contract ERROR!`
      }
    }
    // return created data
    return {
      data: {
        type: newCreatePackage.type,
        title: newCreatePackage.title,
        description: newCreatePackage.description,
        price: newCreatePackage.price,
        isFree: isFree,
        limitVote: newCreatePackage.limitVote,
        limitComment: newCreatePackage.limitComment,
        limitBanner: newCreatePackage.limitBanner,
        createdAt: newCreatePackage.createdAt
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updatePackage = async (data: IUpdatePackage) => {
  try {
    const {
      packageId,
      type,
      title,
      description,
      price,
      limitBanner,
      isFree,
      limitMarketingPromote,
      isDownload,
      isViewChart,
      isOpenApi,
    } = data
    // Check package type matches with constant ["1d", "7d", "1m", "3m"]
    if (!await checkPackage(type)) {
      throw `Package type is wrong`
    }
    // Throw message in case cannot find package id in DB
    const packageInfo = await Package.findById(packageId)
    if (!packageInfo) {
      throw `Package not found!`
    }
    // Throw message if this package is already bought
    const packageIsUsage = await checkIsUsagePackage(data.packageId.toString())
    if (packageIsUsage === true) {
      throw `This package is usage and cannot be update.`
    }

    // Check if price has changed then calculate new percentage price
    let isUpdateContract = false
    let updateTemp: IUpdatePackageTemp = {}
    if (price !== packageInfo.price) {
      isUpdateContract = true
      updateTemp.tokenStake = price * PERCENT_REWARD.STAKE
      updateTemp.tokenVote = price * PERCENT_REWARD.VOTE
      updateTemp.tokenComment = price * PERCENT_REWARD.COMMENT
      updateTemp.tokenFree = price * PERCENT_REWARD.FREE
      updateTemp.tokenMarketing = price * PERCENT_REWARD.MARKETING
      updateTemp.tokenGas = price * PERCENT_REWARD.GAS
      updateTemp.baseRewardPerVot = (updateTemp.tokenVote) / BASE_REWARD.VOTE_MAX
      updateTemp.baseRewardPerComment = (updateTemp.tokenComment) / BASE_REWARD.VOTE_MAX
      updateTemp.adminPortion = updateTemp.tokenFree + updateTemp.tokenMarketing + updateTemp.tokenGas

      updateTemp.tokenVote = +updateTemp.tokenVote.toFixed(0)
      updateTemp.tokenStake = +updateTemp.tokenStake.toFixed(0)
      updateTemp.tokenMarketing = +updateTemp.tokenMarketing.toFixed(0)
      updateTemp.tokenComment = +updateTemp.tokenComment.toFixed(0)
      updateTemp.tokenGas = +updateTemp.tokenGas.toFixed(0)
      updateTemp.tokenFree = +updateTemp.tokenFree.toFixed(0)

      let sumAll = updateTemp.tokenStake + updateTemp.tokenVote + updateTemp.tokenComment + updateTemp.tokenFree + updateTemp.tokenMarketing + updateTemp.tokenGas
      let sumPrice = 0
      if (sumAll > price) {
        sumPrice = sumAll - price
        sumAll = sumAll - sumPrice
        updateTemp.tokenVote = updateTemp.tokenVote - 1
      } else {
        sumPrice = price - sumAll
        sumAll = sumAll + sumPrice
        updateTemp.tokenVote = updateTemp.tokenVote + 1
      }

      if (sumAll !== price) {
        throw `Sum price wrong!`
      }
    } else {
      updateTemp.tokenVote = packageInfo.tokenVote
      updateTemp.tokenStake = packageInfo.tokenStake
      updateTemp.tokenMarketing = packageInfo.tokenMarketing
      updateTemp.tokenComment = packageInfo.tokenComment
      updateTemp.tokenGas = packageInfo.tokenGas
      updateTemp.tokenFree = packageInfo.tokenFree
    }

    // Check if price has changed update in smart contract
    if (
      process.env.PACKAGE_ADDRESS != "" &&
      updateTemp && isUpdateContract == true
    ) {
      const updatePackageContract: any = await updatePackageInContract(
        packageId.toString(),
        +updateTemp.tokenVote,
        +updateTemp.tokenComment,
        +updateTemp.tokenStake,
        +updateTemp.adminPortion,
        +updateTemp.baseRewardPerVot,
        +updateTemp.baseRewardPerComment
      )
      if (updatePackageContract) {
        if (updatePackageContract.status !== true) {
          await validatePackage(updatePackageContract.message)
        }
      } else {
        throw `Smart contract ERROR!`
      }
    }

    // Update package data in DB
    const dateTime = new Date().getTime()
    const resultUpdate: any = await Package.findOneAndUpdate({
      _id: packageId
    }, {
      type: type,
      title: title,
      price: price,
      isFree: isFree ? isFree : packageInfo.isFree,
      limitBanner: limitBanner,
      description: description,
      tokenStake: updateTemp.tokenStake,
      tokenVote: updateTemp.tokenVote,
      tokenComment: updateTemp.tokenComment,
      tokenFree: updateTemp.tokenFree,
      tokenMarketing: updateTemp.tokenMarketing,
      tokenGas: updateTemp.tokenGas,
      limitMarketingPromote: limitMarketingPromote ? limitMarketingPromote : packageInfo.limitMarketingPromote,
      isDownload: isDownload,
      isViewChart: isViewChart,
      isOpenApi: isOpenApi,
      updatedAt: dateTime
    }, {
      returnOriginal: false
    })

    // Return updated data
    return {
      data: {
        type: resultUpdate.type,
        title: resultUpdate.title,
        price: resultUpdate.price,
        isFree: resultUpdate.isFree,
        limitBanner: resultUpdate.limitBanner,
        description: resultUpdate.description,
        updatedAt: resultUpdate.updatedAt
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deletePackage = async (data: IDeletePackage) => {
  try {
    // Find package in DB by packageId requested if not found Throw messgae
    const packageData = await Package.findById(data.packageId)
    if (!packageData) {
      throw `Cannot delete Package`
    }
    const packageIsUsage = await checkIsUsagePackage(data.packageId.toString())
    if (packageIsUsage === true) {
      throw `This package is active and cannot be deleted.`
    }
    // Delete package by packageId
    await Package.deleteOne({ _id: data.packageId })
    return {
      data: {
        delete: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getPackageList = async (data: IGetPackageList) => {
  try {
    // Declare query sort skip variable and aet active to query
    let query: IPaginatePackageList = {}
    const skip = data.page <= 1 ? 0 : ((data.page - 1) * data.limit)
    if (data && data.active != null) query.active = data.active

    const packageResult = await Package
      .find(query,
        {
          _id: 1,
          type: 1,
          title: 1,
          price: 1,
          isFree: 1,
          description: 1,
          limitBanner: 1,
          active: 1,
          limitMarketingPromote: 1,
          isDownload: 1,
          isViewChart: 1,
          isOpenApi: 1,
          createdAt: 1,
          updatedAt: 1
        })
      .lean()

    let result = []
    for (let i = 0; i < packageResult.length; i++) {
      const isUsed = await checkIsUsagePackage(packageResult[i]._id)
      result.push({ ...packageResult[i], isUsed })
    }

    let totalResult = result
    if (data && data.isUsed != null) {
      totalResult = result.filter((packageResult: any) => packageResult.isUsed == data.isUsed)
    }
    const count = totalResult.length

    //sort decending order by data.sort
    totalResult.sort((a, b) => b[data.sort] - a[data.sort])

    let finalResult = totalResult.slice(skip, data.page * data.limit)

    // Return package list data active
    return {
      count: count,
      current: data.page <= 1 ? 1 : data.page,
      limit: data.limit,
      data: finalResult.length > 0 ? await setPackageList(finalResult) : []
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateStatusPackage = async (data: IUpdateStatusPackage) => {
  try {
    const {
      packageId,
      active
    } = data
    // Find package in DB by packageId requested if not found Throw messgae
    const packageData = await Package.findById(packageId)
    if (!packageData) {
      throw `Cannot update active status!!`
    }

    const packageIsUsage = await checkIsUsagePackage(data.packageId.toString())
    if (packageIsUsage === true) {
      throw `This package is usage and cannot be update.`
    }
    // Update active status in DB (true false) then return
    await Package.findOneAndUpdate({
      _id: packageId
    }, {
      active: active,
      updatedAt: new Date().getTime(),
    }, {
      returnOriginal: false
    })
    return {
      data: {
        active: active
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createPackage,
  updatePackage,
  deletePackage,
  getPackageList,
  updateStatusPackage
}