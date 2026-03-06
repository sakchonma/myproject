import StakedModel from "../../models/stakedUPO"
import StakedUPODepositModel from "../../models/stakedUPODeposit"
import ProfileModel from "../../models/profile"
import { getUserInfo } from "../../helpers/contract/stakingUPO"

import {
  ICreateStaked,
  IUpdateStaked,
  IUpdateFromContract
} from "../../types/stakedUPO"
import { checkAbi } from "../../utils/stakedUPO"

const createStaked = async (data: ICreateStaked) => {
  try {
    if (!await checkAbi(data.abiName)) {
      throw `abiName is wrong`
    }
    const dateTime = new Date().getTime()
    const newStaked: any = new StakedModel({
      title: data.title,
      description: data.description,
      stakingAddress: data.stakingAddress,
      tokenAddress: data.tokenAddress,
      startDate: data.startDate,
      endDate: data.endDate,
      userStakeLimit: data.userStakeLimit,
      poolStakeLimit: data.poolStakeLimit,
      percentage: data.percentage,
      duration: data.duration,
      abiName: data.abiName,
      tokenSymbol: data.tokenSymbol.toUpperCase(),
      active: true,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newStaked.save()
    return {
      data: newStaked
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateStaked = async (data: IUpdateStaked) => {
  try {
    const dateTime = new Date()
    const updateStaked: any = await StakedModel.findOneAndUpdate({
      _id: data.stakedId
    }, {
      title: data.title,
      description: data.description,
      stakingAddress: data.stakingAddress,
      tokenAddress: data.tokenAddress,
      startDate: data.startDate,
      endDate: data.endDate,
      userStakeLimit: data.userStakeLimit,
      poolStakeLimit: data.poolStakeLimit,
      percentage: data.percentage,
      duration: data.duration,
      abiName: data.abiName,
      tokenSymbol: data.tokenSymbol.toUpperCase(),
      updatedAt: dateTime,
    }, {
      returnOriginal: false
    })
    return {
      data: updateStaked
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateDepositFromContract = async (data: IUpdateFromContract) => {
  try {
    const dateTime = new Date()
    const stakedList = await StakedModel.find({ active: true }).lean()

    if (data.startAt <= 0) {
      throw `StartAt must greater than 0.`
    }

    if (data.startAt > data.endAt) {
      throw `StartAt must greater than endAt.`
    }

    const skip = data.startAt - 1 // start from 1
    const limit = (data.endAt - data.startAt) + 1

    const userList = await ProfileModel.find({})
      .skip(skip)
      .limit(limit)
      .select({ address: 1 })
      .lean()

    for (let i = 0; i < userList.length; i++) {
      for (let j = 0; j < stakedList.length; j++) {
        const getUserInfoContract: any = await getUserInfo(stakedList[j].abiName, stakedList[j].stakingAddress, userList[i].address)
        if (!getUserInfoContract) {
          throw `Smart contract ERROR stakedId: ${stakedList[j]._id}  userId: ${userList[i]._id}!`
        }

        if (+getUserInfoContract.stakeAmount > 0) {
          await StakedUPODepositModel.findOneAndUpdate({
            stakedUPO: stakedList[j]._id,
            profile: userList[i]._id,
            fromContract: true
          }, {
            claimStatus: false,
            amount: getUserInfoContract.stakeAmount,
            createdAt: dateTime,
            updatedAt: dateTime
          }, { upsert: true, setDefaultsOnInsert: true })
        }
      }
    }
    return {
      data: "success"
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createStaked,
  updateStaked,
  updateDepositFromContract
}