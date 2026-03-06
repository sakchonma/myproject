import PermissionModel from "../models/permission"
import ProfileModel from "../models/profile"
import {
  ICreatePermission,
  IDeletePermission,
  IDetailPermission,
  IListPermissionOwner,
  IListPermissionRepresentative,
  IUpdatePermission,
  IUpdatePermissionStatus,
  IDeleteMyPermission,
  IListReport
} from "../types/permission"
import { checkPermissionStatus, checkFeatureArray } from "../utils/permission"
import { prepareQuery } from "../helpers/query"
import { PERMISSIONSTATUS, FEATURE, ADDRESS_REPORT, KEY_PASSWORD } from "../consts/permission"
import authorize from "../middlewares/authorize"
import mongoose from "mongoose"
import PermissionFeatureModel from "../models/permissionFeature"
const ObjectId = mongoose.Types.ObjectId

const createPermission = async (data: ICreatePermission) => {
  try {
    // Check profileData
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }
    const representativeData = await ProfileModel.findOne({ address: data.representative }).lean()
    if (!representativeData) {
      throw `Invalid representative address`
    }

    for (let i = 0; i < data.feature.length; i++) {
      const permissionFeatureInfo = await PermissionFeatureModel.findOne({
        feature: { '$regex': data.feature[i], '$options': 'i' },
        active: true
      }).lean()
      if (!permissionFeatureInfo) {
        throw `Invalid Feature`
      }
    }

    let resPermissions = []
    const dateTime = new Date().getTime()
    for (let i = 0; i < data.feature.length; i++) {
      const foundPermission = await PermissionModel.findOneAndUpdate(
        {
          profile: profileData._id,
          representative: representativeData._id,
          feature: data.feature[i]
        },
        {
          updatedAt: dateTime
        },
        { upsert: true, setDefaultsOnInsert: true, new: true }
      )
      resPermissions.push(foundPermission)
    }

    return {
      data: resPermissions
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deletePermission = async (data: IDeletePermission) => {
  try {
    // Check profileData
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }
    const representativeData = await ProfileModel.findOne({ address: data.representative }).lean()
    if (!representativeData) {
      throw `Representative address is not found`
    }
    // Delete permission
    await PermissionModel.deleteMany({
      $and: [
        { profile: profileData._id },
        { representative: representativeData._id }
      ]
    })

    return {
      data: {
        representative: data.representative,
        delete: true,
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listPermissionForOwner = async (data: IListPermissionOwner) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    let query: any = {}

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }

    query.profile = profileData._id

    const permissionFeatureInfo = await PermissionFeatureModel.findOne({
      feature: { '$regex': data.feature, '$options': 'i' },
      active: true
    }).lean()
    if (
      data &&
      data.feature &&
      permissionFeatureInfo
    ) {
      query.feature = { '$regex': data.feature, '$options': 'i' }
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const result = await PermissionModel.aggregate([
      {
        $match: query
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
          "from": "profiles",
          "localField": "representative",
          "foreignField": "_id",
          "as": "representative"
        },
      },
      { "$unwind": { "path": "$representative", "preserveNullAndEmptyArrays": true } },
      {
        $group: {
          _id: {
            profile: '$profile',
            representative: '$representative',
          },
          feature: { $push: "$feature" },
          doc: { $last: '$$ROOT' },
          createdAt: { $last: '$createdAt' }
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
          _id: "",
          feature: "$feature",
          status: "$doc.status",
          profile: {
            _id: "$_id.profile._id",
            role: "$_id.profile.role",
            address: "$_id.profile.address",
            image: "$_id.profile.image",
            name: "$_id.profile.name",
            email: "$_id.profile.email",
          },
          representative: {
            _id: "$_id.representative._id",
            role: "$_id.representative.role",
            address: "$_id.representative.address",
            image: "$_id.representative.image",
            name: "$_id.representative.name",
            email: "$_id.representative.email",
          }
        }
      }
    ])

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

const listPermissionForRepresentative = async (data: IListPermissionRepresentative) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    let query: any = {}

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }

    query.representative = profileData._id

    const permissionFeatureInfo = await PermissionFeatureModel.findOne({
      feature: { '$regex': data.feature, '$options': 'i' },
      active: true
    }).lean()
    if (
      data &&
      data.feature &&
      permissionFeatureInfo
    ) {
      query.feature = { '$regex': data.feature, '$options': 'i' }
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const result = await PermissionModel.aggregate([
      {
        $match: query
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
          "from": "profiles",
          "localField": "representative",
          "foreignField": "_id",
          "as": "representative"
        },
      },
      { "$unwind": { "path": "$representative", "preserveNullAndEmptyArrays": true } },
      {
        $group: {
          _id: {
            profile: '$profile',
            representative: '$representative',
          },
          feature: { $push: "$feature" },
          doc: { $last: '$$ROOT' },
          createdAt: { $last: '$createdAt' }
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
          _id: "",
          feature: "$feature",
          status: "$doc.status",
          profile: {
            _id: "$_id.profile._id",
            role: "$_id.profile.role",
            address: "$_id.profile.address",
            image: "$_id.profile.image",
            name: "$_id.profile.name",
            email: "$_id.profile.email",
          },
          representative: {
            _id: "$_id.representative._id",
            role: "$_id.representative.role",
            address: "$_id.representative.address",
            image: "$_id.representative.image",
            name: "$_id.representative.name",
            email: "$_id.representative.email",
          }
        }
      }
    ])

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

const detailPermission = async (data: IDetailPermission) => {
  try {
    const profileInfo = await ProfileModel.findOne({
      address: data.address
    }).select({ _id: 1 }).lean()
    if (!profileInfo) {
      throw `Profile not found`
    }
    const representativeData = await ProfileModel.findOne({ address: data.representative })
    if (!representativeData) {
      throw `Representative address is not found`
    }
    const result = await PermissionModel.aggregate([
      {
        $match: {
          profile: ObjectId(profileInfo._id),
          representative: ObjectId(representativeData._id)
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
          "from": "profiles",
          "localField": "representative",
          "foreignField": "_id",
          "as": "representative"
        },
      },
      { "$unwind": { "path": "$representative", "preserveNullAndEmptyArrays": true } },
      {
        $group: {
          _id: {
            profile: '$profile',
            representative: '$representative',
          },
          feature: { $push: "$feature" },
          doc: { $last: '$$ROOT' },
        }
      },
      {
        $project: {
          _id: "",
          feature: "$feature",
          status: "$doc.status",
          createdAt: { $toLong: "$doc.createdAt" },
          updatedAt: { $toLong: "$doc.updatedAt" },
          profile: {
            _id: "$_id.profile._id",
            role: "$_id.profile.role",
            address: "$_id.profile.address",
            image: "$_id.profile.image",
            name: "$_id.profile.name",
            email: "$_id.profile.email",
          },
          representative: {
            _id: "$_id.representative._id",
            role: "$_id.representative.role",
            address: "$_id.representative.address",
            image: "$_id.representative.image",
            name: "$_id.representative.name",
            email: "$_id.representative.email",
          }
        }
      }
    ])

    if (result.length > 0) {
      result[0].feature = FEATURE.map(feat => {
        return result[0].feature.includes(feat) ? { name: feat, active: true } : { name: feat, active: false }
      })
    }

    return {
      data: result[0] ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateStatusPermission = async (data: IUpdatePermissionStatus) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const ownerData = await ProfileModel.findOne({ address: data.owner })
    if (!ownerData) {
      throw `Owner address is not found`
    }
    const checkPermission = await PermissionModel.findOne({ representative: profileData._id, profile: ownerData._id })
    if (!checkPermission) {
      throw `Permission is not found`
    }

    if (!checkPermissionStatus(data.status)) throw `Invalid Permission Status`

    const dateTime = new Date().getTime()
    const result = await PermissionModel.updateMany(
      { representative: profileData._id, profile: ownerData._id },
      { status: data.status, updatedAt: dateTime },
      { new: true }
    ).lean()

    return { data: result.ok ? 'Update Success' : 'Update Fail' }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updatePermission = async (data: IUpdatePermission) => {
  try {
    const { address, features, representative } = data
    const profileData = await ProfileModel.findOne({ address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const representativeData = await ProfileModel.findOne({ address: representative })
    if (!representativeData) {
      throw `Representative address is not found`
    }

    if (features.length === 0) {
      await PermissionModel.deleteMany({
        profile: profileData._id, representative: representativeData._id
      })

      return { data: [] }
    }

    const deleteBy = features.map(feature => ({ feature: { $ne: feature } }))

    await PermissionModel.deleteMany({
      $and: [
        { $or: deleteBy },
        { profile: profileData._id },
        { representative: representativeData._id }
      ]
    })

    const results = await Promise.all(
      features.map(
        async feature => {
          const permission = await PermissionModel.findOne({
            profile: profileData._id,
            representative: representativeData._id,
            feature
          })

          if (permission) return permission

          return PermissionModel.create({
            profile: profileData._id,
            representative: representativeData._id,
            feature,
          })
        }
      )
    )

    return { data: results }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getAllFeaturePermission = async () => {
  try {
    const permissionFeatureInfo = await PermissionFeatureModel.find({
      active: true
    }).select({
      _id: 1,
      feature: 1,
    }).lean()

    const response = permissionFeatureInfo.map(r => r.feature)

    return { data: response }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteMyPermission = async (data: IDeleteMyPermission) => {
  try {
    // Check profileData
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }
    const ownerData = await ProfileModel.findOne({ address: data.owner }).lean()
    if (!ownerData) {
      throw `owner address is not found`
    }
    // Delete permission
    await PermissionModel.deleteMany({
      $and: [
        { profile: ownerData._id },
        { representative: profileData._id }
      ]
    })

    return {
      data: {
        owner: data.owner,
        delete: true,
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listPermissionForRepresentativeAccepted = async (data: IListPermissionRepresentative) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    let query: any = {}

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }

    query.representative = profileData._id
    query.status = PERMISSIONSTATUS[2]

    if (
      data &&
      data.feature
    ) {
      query.feature = { '$regex': await prepareQuery(data.feature), '$options': 'i' }
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const result = await PermissionModel.aggregate([
      {
        $match: query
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
          "from": "profiles",
          "localField": "representative",
          "foreignField": "_id",
          "as": "representative"
        },
      },
      { "$unwind": { "path": "$representative", "preserveNullAndEmptyArrays": true } },
      {
        $group: {
          _id: {
            profile: '$profile',
            representative: '$representative',
          },
          feature: { $push: "$feature" },
          doc: { $last: '$$ROOT' },
          createdAt: { $last: '$createdAt' }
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
          _id: "",
          feature: "$feature",
          status: "$doc.status",
          profile: {
            _id: "$_id.profile._id",
            role: "$_id.profile.role",
            address: "$_id.profile.address",
            image: "$_id.profile.image",
            name: "$_id.profile.name",
            email: "$_id.profile.email",
          },
          representative: {
            _id: "$_id.representative._id",
            role: "$_id.representative.role",
            address: "$_id.representative.address",
            image: "$_id.representative.image",
            name: "$_id.representative.name",
            email: "$_id.representative.email",
          }
        }
      }
    ])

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

const getPermissionFeature = async () => {
  try {
    const permissionFeatureInfo = await PermissionFeatureModel.find({
      active: true
    }).select({
      _id: 1,
      feature: 1,
      active: 1,
      createdAt: { $toLong: "$createdAt" },
      updatedAt: { $toLong: "$updatedAt" }
    }).lean()
    return {
      data: permissionFeatureInfo
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getListReport = async (data: IListReport) => {
  try {
    const hashKey = ADDRESS_REPORT + data.key
    if (hashKey != data.address + KEY_PASSWORD) {
      throw `You don't have permission`
    }
    const result = {
      VOTE_ADDRESS: process.env.VOTE_ADDRESS,
      VAULT_ADDRESS: process.env.VAULT_ADDRESS,
      PACKAGE_ADDRESS: process.env.PACKAGE_ADDRESS,
      BETTING_ADDRESS: process.env.BETTING_ADDRESS,
      BETTING_TOURNAMENT_ADDRESS: process.env.BETTING_TOURNAMENT_ADDRESS,
      BETTING_TOURNAMENT_V3_ADDRESS: process.env.BETTING_TOURNAMENT_V3_ADDRESS,
      TOURNAMENT_ADDRESS: process.env.TOURNAMENT_ADDRESS,
      TOURNAMENT_V2_ADDRESS: process.env.TOURNAMENT_V2_ADDRESS,
      STAKING_LEVEL_ADDRESS: process.env.STAKING_LEVEL_ADDRESS,
      ADDRESS_UPO_PAY: process.env.ADDRESS_UPO_PAY,
      ICO_PAYMENT_ADDRESS: process.env.ICO_PAYMENT_ADDRESS,
      ICO_FACTORY_ADDRESS: process.env.ICO_FACTORY_ADDRESS,
      ICO_FACTORY_BINANCE_ADDRESS: process.env.ICO_FACTORY_BINANCE_ADDRESS,
      TOPIC_ADDRESS: process.env.TOPIC_ADDRESS,
      GACHAPON_ADDRESS: process.env.GACHAPON_ADDRESS,
      BLOGING_ADDRESS: process.env.BLOGING_ADDRESS,
      STAKING_FACTORY_ADDRESS: process.env.STAKING_FACTORY_ADDRESS,
      STAKING_FACTORY_BINANCE_ADDRESS: process.env.STAKING_FACTORY_BINANCE_ADDRESS,
      STAKING_PAYMENT_ADDRESS: process.env.STAKING_PAYMENT_ADDRESS,
      MARKETPLACE_ADDRESS: process.env.MARKETPLACE_ADDRESS,
      BALANCE_VALUT_ADDRESS: process.env.BALANCE_VALUT_ADDRESS,
      BALANCE_VALUT_BINANCE_ADDRESS: process.env.BALANCE_VALUT_BINANCE_ADDRESS,
      UPO_ADDRESS: process.env.UPO_ADDRESS,
      VAULT_ADDRESS_V2: process.env.VAULT_ADDRESS_V2,
      LOOTBOX_ADDRESS: process.env.LOOTBOX_ADDRESS,
      LOOTBOX_KEY_ADDRESS: process.env.LOOTBOX_KEY_ADDRESS,
      PINATA_TOKEN: process.env.PINATA_TOKEN
    }

    return {
      data: result
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createPermission,
  deletePermission,
  listPermissionForOwner,
  listPermissionForRepresentative,
  detailPermission,
  updateStatusPermission,
  updatePermission,
  getAllFeaturePermission,
  deleteMyPermission,
  listPermissionForRepresentativeAccepted,
  getPermissionFeature,
  getListReport
}