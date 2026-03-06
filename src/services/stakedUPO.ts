import ProfileModel from "../models/profile"
import StakedUPOModel from "../models/stakedUPO"
import StakedUPODepositModel from "../models/stakedUPODeposit"
import OwnerStakedDepositModel from "../models/ownerStakedDeposit"
import ChainModel from "../models/chain"
import {
  IDetailStakedUPO,
  IListMyStaked,
  IListStaked,
  IDepositStaked,
  IGetCountMyStaked
} from "../types/stakedUPO"
import { getPoolStakeTotal, getPercentage } from "../helpers/stakedUPO"
import { ABINAME } from "../consts/stakedUPO"
import { getRpcFaster } from "../helpers/rpc"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listStaked = async (data: IListStaked) => {
  try {
    let query: any = {}

    const page = data.page ? data.page : 0;
    const sort = data.sortAsc ? JSON.parse('{"' + data.sort + '":1}') : JSON.parse('{"' + data.sort + '":-1}')
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    query.active = true

    const result = await await StakedUPOModel.aggregate([
      {
        $match: {
          ...query
        }
      },
      {
        $sort: { duration: 1 }
      },
      {
        $group: {
          _id: "$title",
          listUPO: {
            $push: {
              _id: '$_id',
              title: '$title',
              description: '$description',
              stakingAddress: '$stakingAddress',
              tokenAddress: '$tokenAddress',
              userStakeLimit: '$userStakeLimit',
              poolStakeLimit: '$poolStakeLimit',
              percentage: '$percentage',
              duration: '$duration',
              tokenSymbol: '$tokenSymbol',
              active: '$active',
              abiName: '$abiName',
              startDate: {
                "$toLong": "$startDate"
              },
              endDate: {
                "$toLong": "$endDate"
              },
              createdAt: {
                "$toLong": "$createdAt"
              },
              updatedAt: {
                "$toLong": "$updatedAt"
              },
            }
          },
          title: { $last: '$title' },
          userStakeLimit: { $last: '$userStakeLimit' },
          poolStakeLimit: { $last: '$poolStakeLimit' },
          percentage: { $last: '$percentage' },
          createdAt: { $last: "$createdAt" },
        }
      },
      {
        $sort: sort
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        $project: {
          _id: 0,
          title: '$title',
          listUPO: "$listUPO",
        }
      },
    ])

    for (let index = 0; index < result.length; index++) {
      for (let j = 0; j < result[index].listUPO.length; j++) {
        const poolStakeTotal = await getPoolStakeTotal(result[index].listUPO[j]._id, result[index].listUPO[j].stakingAddress, result[index].listUPO[j].abiName)
        result[index].listUPO[j].poolStakeTotal = poolStakeTotal

        const percentage = result[index].listUPO[j].abiName == ABINAME[1] ?
          await getPercentage(result[index].listUPO[j]._id, result[index].listUPO[j].stakingAddress, result[index].listUPO[j].abiName) :
          result[index].listUPO[j].percentage

        result[index].listUPO[j].percentage = percentage
      }
    }

    return {
      count: result.length,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const depositStaked = async (data: IDepositStaked) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).select({ _id: 1 }).lean()
    if (!profileData) {
      throw `Profile is not found`
    }

    const foundStaked = await StakedUPOModel.findOne({ _id: data.stakedId }).select({ _id: 1 }).lean()
    if (!foundStaked) {
      throw `Stake data is not found`
    }
    const dateTime = new Date().getTime()
    const newStakedUPODeposit = new StakedUPODepositModel({
      stakedUPO: data.stakedId,
      profile: profileData._id,
      claimStatus: false,
      amount: data.amount,
      createdAt: dateTime,
      updatedAt: dateTime,
    })

    await newStakedUPODeposit.save()
    return {
      data: newStakedUPODeposit
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailMyStakedUPO = async (data: IDetailStakedUPO) => {
  try {
    const profileInfo = await ProfileModel.findOne({
      address: data.address
    })
    const result = await StakedUPODepositModel.aggregate([
      {
        $match: {
          stakedUPO: ObjectId(data.stakingUPOId),
          profile: ObjectId(profileInfo._id)
        }
      },
      {
        "$lookup":
        {
          "from": "stakedupos",
          "localField": "stakedUPO",
          "foreignField": "_id",
          "as": "stakedupoData"
        }
      },
      { "$unwind": { "path": "$stakedupoData", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "as": "profile"
        },
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
      {
        $group: {
          _id: {
            ownerStaked: "$stakedUPO",
            profile: "$profile",
          },
          totalAmount: { $sum: '$amount' },
          doc: { $last: '$$ROOT' },
        }
      },
      {
        $project: {
          _id: 0,
          claimStatus: "$doc.claimStatus",
          amount: "$totalAmount",
          createdAt: { $toLong: "$doc.createdAt" },
          updatedAt: { $toLong: "$doc.createdAt" },
          stakedUPO: {
            title: "$doc.stakedupoData.title",
            description: "$doc.stakedupoData.description",
            stakingAddress: "$doc.stakedupoData.stakingAddress",
            tokenAddress: "$doc.stakedupoData.tokenAddress",
            startDate: { $toLong: "$doc.stakedupoData.startDate" },
            endDate: { $toLong: "$doc.stakedupoData.endDate" },
            userStakeLimit: "$doc.stakedupoData.userStakeLimit",
            poolStakeLimit: "$doc.stakedupoData.poolStakeLimit",
            percentage: { $cond: [{ $eq: ['$doc.stakedupoData.abiName', ABINAME[1]] }, { $divide: ["$doc.stakedupoData.percentage", 100] }, "$doc.stakedupoData.percentage"] },
            duration: "$doc.stakedupoData.duration",
            abiName: "$doc.stakedupoData.abiName",
            tokenSymbol: "$doc.stakedupoData.tokenSymbol",
            active: "$doc.stakedupoData.active",
          },
          profile: {
            _id: "$doc.profile._id",
            role: "$doc.profile.role",
            address: "$doc.profile.address",
            image: "$doc.profile.image",
            name: "$doc.profile.name",
          }
        }
      }
    ])

    return {
      data: result.length > 0 ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMyStaked = async (data: IListMyStaked) => {
  try {
    let page = 0

    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const profileInfo = await ProfileModel.findOne({
      address: data.address
    })
    if (!profileInfo) {
      throw `Profile is not found`
    }
    const countDocument = await StakedUPODepositModel.aggregate([
      {
        $match: {
          profile: ObjectId(profileInfo._id)
        }
      },
      {
        "$lookup":
        {
          "from": "stakedupos",
          "localField": "stakedUPO",
          "foreignField": "_id",
          "as": "stakedupoData"
        }
      },
      { "$unwind": { "path": "$stakedupoData", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "as": "profile"
        },
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
      {
        $group: {
          _id: {
            stakedUPO: "$stakedUPO",
            profile: "$profile",
          },
          totalAmount: { $sum: '$amount' },
          doc: { $last: '$$ROOT' },
        }
      },
      {
        $count: "total"
      }
    ])
    const count: number = countDocument.length > 0 ? countDocument[0].total : 0
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    const result = await StakedUPODepositModel.aggregate([
      {
        $match: {
          profile: ObjectId(profileInfo._id)
        }
      },
      {
        "$lookup":
        {
          "from": "stakedupos",
          "localField": "stakedUPO",
          "foreignField": "_id",
          "as": "stakedupoData"
        }
      },
      { "$unwind": { "path": "$stakedupoData", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "as": "profile"
        },
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
      {
        $group: {
          _id: {
            stakedUPO: "$stakedUPO",
            profile: "$profile",
          },
          totalAmount: { $sum: '$amount' },
          doc: { $last: '$$ROOT' },
        }
      },
      {
        $sort: {
          createdAt: -1
        }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        $project: {
          _id: 0,
          claimStatus: "$doc.claimStatus",
          amount: "$totalAmount",
          createdAt: { $toLong: "$doc.createdAt" },
          updatedAt: { $toLong: "$doc.createdAt" },
          stakedUPO: {
            title: "$doc.stakedupoData.title",
            description: "$doc.stakedupoData.description",
            stakingAddress: "$doc.stakedupoData.stakingAddress",
            tokenAddress: "$doc.stakedupoData.tokenAddress",
            startDate: { $toLong: "$doc.stakedupoData.startDate" },
            endDate: { $toLong: "$doc.stakedupoData.endDate" },
            userStakeLimit: "$doc.stakedupoData.userStakeLimit",
            poolStakeLimit: "$doc.stakedupoData.poolStakeLimit",
            percentage: { $cond: [{ $eq: ['$doc.stakedupoData.abiName', ABINAME[1]] }, { $divide: ["$doc.stakedupoData.percentage", 100] }, "$doc.stakedupoData.percentage"] },
            duration: "$doc.stakedupoData.duration",
            abiName: "$doc.stakedupoData.abiName",
            tokenSymbol: "$doc.stakedupoData.tokenSymbol",
            active: "$doc.stakedupoData.active",
          },
          profile: {
            _id: "$doc.profile._id",
            role: "$doc.profile.role",
            address: "$doc.profile.address",
            image: "$doc.profile.image",
            name: "$doc.profile.name",
          }
        }
      }
    ])

    const foundDefaultChain = await ChainModel.findOne({ defaultUPO: true }, { _id: 1 }).lean()
    
    let chain = {
      networkName: "",
      rpcUrl: "",
      currencySymbol: "",
      blockExplorerUrl: "",
      chain: "",
      chainId: "",
      chainName: "",
    }
    for (let index = 0; index < foundDefaultChain.length; index++) {
      const chainDataId = foundDefaultChain[index]._id
      const rpcFasterData = await getRpcFaster(chainDataId)
      chain = rpcFasterData
    }

    for (let i = 0; i < result.length; i++) {
      result[i].chain = chain
    }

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

const withdrawMystakedUPO = async (data: IDetailStakedUPO) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `Profile is not found`
    }

    const stakedUPO = await StakedUPOModel.findOne({ _id: data.stakingUPOId }).lean()
    if (!stakedUPO) throw `Staked is not found`

    const checkMystaked = await StakedUPODepositModel.findOne({ profile: data.stakingUPOId, stakedUPO: data.stakingUPOId }).lean()
    if (!checkMystaked) throw `Your staked is not found`

    await StakedUPODepositModel.updateMany(
      {
        stakedUPO: stakedUPO._id,
        profile: profileData._id
      },
      { $set: { claimStatus: true } },
      { new: true }
    )

    return {
      data: {
        stakingUPOId: data.stakingUPOId,
        claimStatus: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getCountMystaked = async (data: IGetCountMyStaked) => {
  try {
    const query = {
      profile: ObjectId(data.userId),
      claimStatus: false
    }
    const countMyStakingUPO = await StakedUPODepositModel.distinct('stakedUPO', query)
    const countMyStakingProject = await OwnerStakedDepositModel.distinct('ownerStaked', query)

    return {
      data: {
        countMyStakingUPO: countMyStakingUPO.length,
        countMyStakingProject: countMyStakingProject.length
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}


export {
  listStaked,
  depositStaked,
  detailMyStakedUPO,
  listMyStaked,
  withdrawMystakedUPO,
  getCountMystaked
}