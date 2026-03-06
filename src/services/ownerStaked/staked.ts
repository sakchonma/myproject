import OwnerStakedModel from "../../models/ownerStaked"
import ProjectModel from "../../models/project"
import ProfileModel from "../../models/profile"
import ChainModel from "../../models/chain"
import {
  IListStaked,
  IDetailStaked,
  IListAllStaked,
  IDepositStaking,
  IListMyStaked,
  IListStakedByProject
} from "../../types/ownerStaked"
import { prepareQuery } from "../../helpers/query"
import OwnerStakedDeposit from "../../models/ownerStakedDeposit"
import {
  checkTags,
} from "../../utils/project/projectTemp"
import { getPoolStakeTotal } from "../../helpers/ownerStaked"
import {
  getRpcFaster,
  findChainIdByName
} from "../../helpers/rpc"
import mongoose from "mongoose"

const ObjectId = mongoose.Types.ObjectId

const listStaked = async (data: IListStaked) => {
  try {

    const projectData = await ProjectModel.findOne({
      _id: data.projectId
    })
    if (!projectData) {
      throw `Project is not found`
    }

    let query: any = {}
    query.project = projectData._id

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
    const count: number = await OwnerStakedModel.countDocuments(query)

    const result = await OwnerStakedModel
      .find(query)
      .sort(sort)
      .limit(limit)
      .skip(skip)
      .select({
        project: 1,
        title: 1,
        description: 1,
        stakingAddress: 1,
        tokenAddress: 1,
        startDate: 1,
        endDate: 1,
        userStakeLimit: 1,
        poolStakeLimit: 1,
        percentage: 1,
        stakingOwner: 1,
      })
      .populate({
        path: 'profile',
        select: 'address image name',
      })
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
            "onChainId": "$project.onChainId",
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
    let chainDataId = result[0].project.onChainId
    const onChain = result[0].project.onChain
    if (!chainDataId && onChain) {
      chainDataId = await findChainIdByName(onChain)
    }
    const rpcFasterData = await getRpcFaster(chainDataId)
    result[0].chain = rpcFasterData

    return {
      data: result.length > 0 ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listAllStaked = async (data: IListAllStaked) => {
  try {
    let query: any = {}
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
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { "createdAt": -1 }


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

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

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
      const poolStakeTotal = await getPoolStakeTotal(result[index]._id, result[index].profile._id, result[index].stakingAddress)
      result[index].poolStakeTotal = poolStakeTotal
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

const listMyStaking = async (data: IListMyStaked) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }

    let query: any = {}
    query.profile = profileData._id
    query.claimStatus = false

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { "createdAt": -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const count = await OwnerStakedDeposit.aggregate(
      [
        {
          $match: {
            ...query
          }
        }, {
          $group: {
            _id: '$ownerStaked',
          }
        }, {
          $count: "total"
        }
      ])

    const result = await OwnerStakedDeposit.aggregate([
      {
        $match: {
          ...query
        }
      }, {
        $group: {
          _id: '$ownerStaked',
          doc: { $last: '$$ROOT' },
          totalAmount: { $sum: '$amount' },
        }
      }, {
        $unwind: '$_id'
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "doc.profile",
          "foreignField": "_id",
          "as": "profile"
        }
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "projects",
          "localField": "doc.project",
          "foreignField": "_id",
          "as": "project"
        }
      },
      { "$unwind": { "path": "$project", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "ownerstakeds",
          "localField": "doc.ownerStaked",
          "foreignField": "_id",
          "as": "ownerStaked"
        }
      },
      { "$unwind": { "path": "$ownerStaked", "preserveNullAndEmptyArrays": true } },
      {
        $sort: sort
      }, {
        $skip: skip
      }, {
        $limit: limit
      }, {
        $project: {
          _id: '$_id',
          amount: "$totalAmount",
          updatedAt: {
            "$toLong": "$doc.updatedAt"
          },
          claimStatus: "$doc.claimStatus",
          project: {
            name: "$project.name",
            nameToken: "$project.nameToken",
            addressToken: "$project.addressToken",
            view: "$project.view",
            icon: "$project.icon",
            onChain: "$project.onChain",
            onChainId: "$project.onChainId",
            exchange: "$project.exchange",
            startDate: { "$toLong": "$project.startDate" },
            statusApprove: "$project.statusApprove",
          },
          ownerStaked: {
            startDate: { "$toLong": "$ownerStaked.startDate" },
            endDate: { "$toLong": "$ownerStaked.endDate" },
            title: "$ownerStaked.title",
            userStakeLimit: "$ownerStaked.userStakeLimit",
            poolStakeLimit: "$ownerStaked.poolStakeLimit",
            percentage: "$ownerStaked.percentage",
            stakingAddress: "$ownerStaked.stakingAddress"
          },
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      },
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
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const depositStaking = async (data: IDepositStaking) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }

    const ownerStakeData = await OwnerStakedModel.findOne({
      _id: data.stakingId
    })
      .select({
        project: 1
      })
      .lean()
    if (!ownerStakeData) {
      throw `Stake data is not found`
    }

    const date = new Date().getTime()
    const newOwnerStakedDeposit: any = new OwnerStakedDeposit({
      project: ownerStakeData.project,
      ownerStaked: ownerStakeData._id,
      profile: profileData._id,
      claimStatus: false,
      amount: data.amount,
      createdAt: date,
      updatedAt: date,
    })
    await newOwnerStakedDeposit.save()
    return {
      data: newOwnerStakedDeposit
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailMyStaked = async ({ stakingId, address }: IDetailStaked) => {
  try {
    const profileData = await ProfileModel.findOne({ address })
    if (!profileData) {
      throw `Profile is not found`
    }

    const staked = await OwnerStakedModel.findOne({ _id: stakingId })

    if (!staked) throw `Staked is not found`

    const myStaked = await OwnerStakedDeposit.aggregate([
      {
        $match: {
          ownerStaked: ObjectId(staked._id),
          profile: ObjectId(profileData._id),
          claimStatus: false
        }
      },
      {
        $group: {
          _id: {
            ownerStaked: "$ownerStaked",
            profile: "$profile",
          },
          totalAmount: { $sum: '$amount' },
          doc: { $last: '$$ROOT' },
        }
      },
      {
        $lookup: {
          from: "ownerstakeds",
          localField: "_id.ownerStaked",
          foreignField: "_id",
          as: "ownerStaked"
        },
      },
      { "$unwind": { "path": "$ownerStaked", "preserveNullAndEmptyArrays": true } },
      {
        $lookup: {
          from: "profiles",
          localField: "_id.profile",
          foreignField: "_id",
          as: "profile"
        }
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
      {
        $lookup: {
          from: "projects",
          localField: "doc.project",
          foreignField: "_id",
          as: "project"
        }
      },
      { "$unwind": { "path": "$project", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: "$doc._id",
          ownerStaked: {
            title: "$ownerStaked.title",
            description: "$ownerStaked.description",
            stakingAddress: "$ownerStaked.stakingAddress",
            tokenAddress: "$ownerStaked.tokenAddress",
            startDate: { "$toLong": "$ownerStaked.startDate" },
            endDate: { "$toLong": "$ownerStaked.endDate" },
            userStakeLimit: "$ownerStaked.userStakeLimit",
            poolStakeLimit: "$ownerStaked.poolStakeLimit",
            percentage: "$ownerStaked.percentage",
          },
          profile: {
            role: "$profile.role",
            level: "$profile.level",
            address: "$profile.address",
            name: "$profile.name",
            image: "$profile.image",
          },
          project: {
            "name": "$project.name",
            "nameToken": "$project.nameToken",
            "addressToken": "$project.addressToken",
            "view": "$project.view",
            "icon": "$project.icon",
            "onChain": "$project.onChain",
            "exchange": "$project.exchange",
            "tags": "$project.tags",
            "startDate": { "$toLong": "$project.startDate" },
            "statusApprove": "$project.statusApprove",
          },
          createdAt: {
            "$toLong": "$doc.createdAt"
          },
          updatedAt: {
            "$toLong": "$doc.updatedAt"
          },
        }
      }
    ])

    return {
      data: myStaked.length > 0 ? myStaked[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const withdrawMystaked = async ({ stakingId, address }: IDetailStaked) => {
  try {
    const profileData = await ProfileModel.findOne({ address }).lean()
    if (!profileData) {
      throw `Profile is not found`
    }

    const staked = await OwnerStakedModel.findOne({ _id: stakingId }).lean()

    if (!staked) throw `Staked is not found`

    const myStaked = await OwnerStakedDeposit.updateMany(
      {
        ownerStaked: staked._id,
        profile: profileData._id
      },
      { $set: { claimStatus: true } },
      { new: true }
    )

    return {
      data: {
        success: myStaked.ok ? true : false
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listStakedByProject = async (data: IListStakedByProject) => {
  try {
    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { "createdAt": -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const query = { project: data.projectId }

    const count: number = await OwnerStakedModel.countDocuments(query)

    const selectProject = {
      _id: 1,
      name: 1,
      nameToken: 1,
      icon: 1
    }
    const result = await OwnerStakedModel
      .find(query)
      .populate('project', selectProject)
      .sort(sort)
      .limit(limit)
      .skip(skip)
      .lean()

    for (let index = 0; index < result.length; index++) {
      const poolStakeTotal = await getPoolStakeTotal(result[index]._id, result[index].profile, result[index].stakingAddress)
      result[index].poolStakeTotal = poolStakeTotal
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

export {
  listStaked,
  detailStaked,
  listAllStaked,
  listMyStaking,
  depositStaking,
  detailMyStaked,
  withdrawMystaked,
  listStakedByProject
}