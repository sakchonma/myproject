import OwnerStakedModel from "../../models/ownerStaked"
import ProjectModel from "../../models/project"
import ProjectTempModel from "../../models/projectTemp"
import ProfileModel from "../../models/profile"
import ChainModel from "../../models/chain"
import Web3 from "web3";
import {
  ICreateStaked,
  IUpdateStaked,
  ISaveRewardStaked
} from "../../types/ownerStaked"
import {
  createStakingContract,
  getOwnerStakedCreated,
  calculateReward
} from '../../helpers/contract/stakingFactory'
import {
  approveStaking
} from '../../helpers/contract/stakingPayment'
import {
  IListOwnerStaked,
  IDetailStaked,
  ISaveWithdrawStaked
} from "../../types/ownerStaked"
import {
  balanceOf,
  balanceOfMuliChain,
  allowance,
  allowanceMultiChain
} from '../../helpers/contract/powerfulERC20'
import { prepareQuery } from "../../helpers/query"
import { validateStakingFactory, validateStakingPayment } from "../../helpers/validateFunctionError"
import mongoose from "mongoose"
import { checkTags } from "../../utils/project/projectTemp"
import { FEES } from "../../consts/ownerStaked"
import { FEATURE } from "../../consts/feature"
import {
  getRpcFaster,
  findChainIdByName
} from "../../helpers/rpc"
const ObjectId = mongoose.Types.ObjectId

const createStaked = async (data: ICreateStaked) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }

    const projectData = await ProjectModel.findOne({
      _id: data.projectId,
      profile: profileData._id
    })
    if (!projectData) {
      throw `Project is not found`
    }

    let chainData = null
    if (projectData.onChainId) {
      chainData = await ChainModel.findOne({ _id: projectData.onChainId }).select({ _id: 1, chainId: 1 }).lean()
    }
    else if (projectData.onChain) {
      chainData = await ChainModel.findOne({ name: projectData.onChain }).select({ _id: 1, chainId: 1 }).lean()
    } else {
      throw `can't onChainId and onChain`
    }

    let stakingAddress: any
    if (process.env.STAKING_FACTORY_ADDRESS && process.env.STAKING_FACTORY_BINANCE_ADDRESS && process.env.UPO_ADDRESS) {
      const upoBalance: any = await balanceOf(process.env.UPO_ADDRESS, profileData.address)
      const FEE_WEI: any = Web3.utils.toWei(FEES.toString(), 'ether')
      const FEE_BN: any = Web3.utils.toBN(FEE_WEI)

      const diffUpoBalance = Web3.utils.toBN(upoBalance).cmp(FEE_BN)
      if (diffUpoBalance == -1) {
        throw `Your UPO balance is not enough.`
      }

      const upoAllowance: any = await allowance(process.env.UPO_ADDRESS, profileData.address)
      const diffUpoAllowance = Web3.utils.toBN(upoAllowance).cmp(FEE_BN)
      if (diffUpoAllowance == -1) {
        throw `Your UPO allowance is not enough.`
      }

      const startStakeTime = data.startDate / 1000
      const endStakeTime = data.endDate / 1000
      const startDay = (startStakeTime - (startStakeTime % 86400)) / 86400;
      const endDay = (endStakeTime - (endStakeTime % 86400)) / 86400;
      const duration = endDay - startDay;
      let reward: any = await calculateReward(data.poolStakeLimit, data.percentage, duration, chainData._id, FEATURE[2])
      if (projectData.addressToken === process.env.UPO_ADDRESS) {
        reward = Web3.utils.toBN(reward).add(FEE_BN)
      } else {
        reward = Web3.utils.toBN(reward)
      }

      const rewardBalance: any = await balanceOfMuliChain(projectData.addressToken, profileData.address, chainData._id, FEATURE[2])
      const diffRewardBalance = Web3.utils.toBN(rewardBalance).cmp(reward)
      if (diffRewardBalance == -1) {
        throw `The balance for paying the reward is not enough.`
      }
      const rewardAllowance: any = await allowanceMultiChain(projectData.addressToken, profileData.address, chainData._id, FEATURE[2])
      const diffRewardAllowance = Web3.utils.toBN(rewardAllowance).cmp(reward)

      if (diffRewardAllowance == -1) {
        throw `The allowance for paying the reward is not enough.`
      }
      const startDate = +((new Date(data.startDate).getTime()) / 1000).toFixed(0)
      const endDate = +((new Date(data.endDate).getTime()) / 1000).toFixed(0)
      const successApprove: any = await approveStaking(
        chainData.chainId.toString(),
        projectData.addressToken,
        startDate,
        endDate,
        data.userStakeLimit,
        data.poolStakeLimit,
        data.percentage,
        profileData.address,
        FEES
      )
      if (successApprove) {
        if (successApprove.status !== true) {
          await validateStakingPayment(successApprove.message)
        }
      } else {
        throw `Smart contract ERROR!`
      }
      const successCreateStaking: any = await createStakingContract(
        projectData.addressToken,
        startDate,
        endDate,
        data.userStakeLimit,
        data.poolStakeLimit,
        data.percentage,
        profileData.address,
        chainData._id,
        FEATURE[2]
      )
      if (successCreateStaking) {
        if (successCreateStaking.status !== true) {
          await validateStakingFactory(successCreateStaking.message)
        }
      } else {
        throw `Smart contract ERROR!`
      }
      stakingAddress = await getOwnerStakedCreated(successCreateStaking.blockNumber, chainData._id, FEATURE[2])
    }
    const date = new Date().getTime()
    const newStaked: any = new OwnerStakedModel({
      project: data.projectId,
      title: data.title,
      description: data.description,
      stakingAddress: stakingAddress,
      tokenAddress: projectData.addressToken,
      startDate: data.startDate,
      endDate: data.endDate,
      userStakeLimit: data.userStakeLimit,
      poolStakeLimit: data.poolStakeLimit,
      percentage: data.percentage,
      profile: profileData._id,
      createdAt: date,
      updatedAt: date
    })
    await newStaked.save()

    return { data: newStaked }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateStaked = async (data: IUpdateStaked) => {
  try {
    const profileData = await ProfileModel.findOne({
      address: data.address
    })
    if (!profileData) {
      throw `User with public address is not found`
    }
    //Find ownerStaked
    const stakingData = await OwnerStakedModel.findOne({
      _id: data.stakingId,
      profile: profileData._id
    }).select({ _id: 1 }).lean()

    //Not found
    if (!stakingData) {
      throw `Staking is not found`
    }
    const date = new Date().getTime()

    //Update
    const updateStaking: any = await OwnerStakedModel.findOneAndUpdate({
      _id: stakingData._id,
    }, {
      title: data.title,
      description: data.description,
      updatedAt: date
    }, {
      new: true
    })

    return { data: updateStaking }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listStaked = async (data: IListOwnerStaked) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    const foundProjectTemp = await ProjectTempModel.findOne({
      _id: data.projectTempId,
      profile: profileData._id,
    }).select({
      project: 1
    }).lean()

    if (!foundProjectTemp) {
      throw `Project is not found.`
    }

    if (!foundProjectTemp.project) {
      throw `Project is not approved.`
    }

    let query: any = {}
    query.profile = profileData._id
    query.project = foundProjectTemp.project
    let qryTags: any = {}
    if (
      data &&
      data.tags
    ) {
      const tags = data.tags.replace(/ /g, '').split(',')
      const arrayTags = data.tags.split(',')
      if (!await checkTags(arrayTags)) {
        throw `Tags is wrong`
      }
      qryTags = {
        'project.tags': { $in: tags }
      }
    }

    if (
      data &&
      data.title
    ) {
      query.title = { '$regex': await prepareQuery(data.title), '$options': 'i' }
    }

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : '-createdAt'

    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const countDocument = await OwnerStakedModel.aggregate([
      {
        $match: {
          ...query
        }
      },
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
        "$lookup":
        {
          "from": "projects",
          "localField": "project",
          "foreignField": "_id",
          "as": "project"
        }
      },
      { "$unwind": { "path": "$project", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          ...qryTags
        }
      },
      {
        $count: "total"
      }
    ]
    )
    const count: number = countDocument.length > 0 ? countDocument[0].total : 0

    const result = await OwnerStakedModel.aggregate([
      {
        $match: {
          ...query
        }
      },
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
        "$lookup":
        {
          "from": "projects",
          "localField": "project",
          "foreignField": "_id",
          "as": "project"
        }
      },
      { "$unwind": { "path": "$project", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          ...qryTags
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
          project: {
            "name": "$project.name",
            "nameToken": "$project.nameToken",
            "addressToken": "$project.addressToken",
            "view": "$project.view",
            "icon": "$project.icon",
            "onChain": "$project.onChain",
            "onChainId": "$project.onChainId",
            "exchange": "$project.exchange",
            "tags": "$project.tags",
            "startDate": "$project.startDate",
            "statusApprove": "$project.statusApprove",
          },
          title: 1,
          description: 1,
          stakingAddress: 1,
          tokenAddress: 1,
          startDate: { $toLong: "$startDate" },
          endDate: { $toLong: "$endDate" },
          userStakeLimit: 1,
          poolStakeLimit: 1,
          percentage: 1,
          stakingOwner: 1,
          isAddPoolReward: 1,
          isWithdraw: 1,
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      }
    ])

    for (let index = 0; index < result.length; index++) {
      let chainDataId = result[index].project.onChainId
      const onChain = result[index].project.onChain
      if (!chainDataId && onChain) {
        chainDataId = await findChainIdByName(onChain)
      }
      const rpcFasterData = await getRpcFaster(chainDataId)
      result[index].chain = rpcFasterData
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

const detailStaked = async (data: IDetailStaked) => {
  try {
    const result = await OwnerStakedModel.aggregate([
      {
        $match: {
          _id: ObjectId(data.stakingId)
        }
      },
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
        "$lookup":
        {
          "from": "projects",
          "localField": "project",
          "foreignField": "_id",
          "as": "project"
        }
      },
      { "$unwind": { "path": "$project", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          project: {
            "name": "$project.name",
            "nameToken": "$project.nameToken",
            "addressToken": "$project.addressToken",
            "view": "$project.view",
            "icon": "$project.icon",
            "onChain": "$project.onChain",
            "exchange": "$project.exchange",
            "tags": "$project.tags",
            "startDate": { $toLong: "$project.startDate" },
            "statusApprove": "$project.statusApprove",
          },
          title: 1,
          description: 1,
          stakingAddress: 1,
          tokenAddress: 1,
          startDate: { $toLong: "$startDate" },
          endDate: { $toLong: "$endDate" },
          userStakeLimit: 1,
          poolStakeLimit: 1,
          percentage: 1,
          stakingOwner: 1,
          isAddPoolReward: 1,
          isWithdraw: 1,
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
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

const setPoolRewardStaked = async (data: ISaveRewardStaked) => {
  try {
    const profileData = await ProfileModel.findOne({
      address: data.address
    })
    if (!profileData) {
      throw `User with public address is not found`
    }

    const stakingData = await OwnerStakedModel.findOne({
      _id: data.stakingId,
      profile: profileData._id
    }).select({ _id: 1 }).lean()

    if (!stakingData) {
      throw `Staking is not found`
    }

    const updateStaking: any = await OwnerStakedModel.findOneAndUpdate({
      _id: stakingData._id,
    }, {
      isAddPoolReward: data.isAddPoolReward
    }, {
      new: true
    })

    return {
      data:
      {
        _id: updateStaking._id,
        title: updateStaking.title,
        isAddPoolReward: updateStaking.isAddPoolReward
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const setWithdrawStaked = async (data: ISaveWithdrawStaked) => {
  try {
    const profileData = await ProfileModel.findOne({
      address: data.address
    })
    if (!profileData) {
      throw `User with public address is not found`
    }

    const stakingData = await OwnerStakedModel.findOne({
      _id: data.stakingId,
      profile: profileData._id
    }).select({ _id: 1 }).lean()

    if (!stakingData) {
      throw `Staking is not found`
    }

    const updateStaking: any = await OwnerStakedModel.findOneAndUpdate({
      _id: stakingData._id,
    }, {
      isWithdraw: data.isWithdraw
    }, {
      new: true
    })

    return {
      data:
      {
        _id: updateStaking._id,
        title: updateStaking.title,
        isWithdraw: updateStaking.isWithdraw
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getFees = async () => {
  try {
    return {
      data: { fees: FEES }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createStaked,
  updateStaked,
  listStaked,
  detailStaked,
  setPoolRewardStaked,
  setWithdrawStaked,
  getFees
}