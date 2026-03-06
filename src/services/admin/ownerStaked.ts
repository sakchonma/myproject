import OwnerStaked from "../../models/ownerStaked"

import {
  IUpdateTime,
} from "../../types/ownerStaked"

import {
  increaseTime
} from '../../helpers/contract/stakingV2'

const updateTime = async (data: IUpdateTime) => {
  try {

    if (data.time <= 0) {
      throw `Time must greater than 0`
    }
    const foundStaked: any = await OwnerStaked.findOne({
      _id: data.stakingId
    }).lean()

    if (!foundStaked) {
      throw `Staked is not found.`
    }

    const successIncrease: any = await increaseTime(foundStaked.stakingAddress, data.time)
    if (successIncrease) {
      if (successIncrease.status !== true) {
        throw successIncrease.message
      }
    } else {
      throw `Smart contract ERROR!`
    }

    const dateTime = new Date()
    const startDate = new Date(foundStaked.startDate).getTime() - (data.time * 1000)
    const endDate = new Date(foundStaked.endDate).getTime() - (data.time * 1000)

    const updateStaked: any = await OwnerStaked.findOneAndUpdate({
      _id: data.stakingId
    }, {
      startDate: startDate,
      endDate: endDate,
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

export {
  updateTime
}