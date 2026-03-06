import {
  ICreatePermissionFeature,
  IDeletePermissionFeature,
  IGetPermissionFeature,
  IUpdatePermissionFeature,
  ISetActivePermissionFeature
} from "../../types/permission"
import PermissionFeatureModel from "../../models/permissionFeature"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createPermissionFeature = async (data: ICreatePermissionFeature) => {
  try {
    const permissionFeatureInfo = await PermissionFeatureModel.findOne({
      feature: { '$regex': data.feature, '$options': 'i' },
      active: true
    })
    if (permissionFeatureInfo) {
      throw `This feature already exists.`
    }

    const dateTime = new Date().getTime()
    const savePermissionFeatureDoc = new PermissionFeatureModel({
      feature: data.feature,
      active: true,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    const savePermissionFeature = await savePermissionFeatureDoc.save()
    return {
      data: savePermissionFeature
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updatePermissionFeature = async (data: IUpdatePermissionFeature) => {
  try {
    const permissionFeatureInfo = await PermissionFeatureModel.findOne({
      feature: { '$regex': data.feature, '$options': 'i' },
      active: true
    })
    if (permissionFeatureInfo && permissionFeatureInfo._id.toString() != data.id.toString()) {
      throw `This feature already exists.`
    }

    const dateTime = new Date().getTime()
    const updatePermissionFeature = await PermissionFeatureModel.findOneAndUpdate({
      _id: data.id
    }, {
      feature: data.feature,
      updatedAt: dateTime
    })

    return {
      data: updatePermissionFeature
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deletePermissionFeature = async (data: IDeletePermissionFeature) => {
  try {
    await PermissionFeatureModel.deleteOne({ _id: data.id })

    return {
      data: {
        id: data.id,
        delete: true,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getPermissionFeature = async (data: IGetPermissionFeature) => {
  try {
    const page = data.page ? data.page : 0
    const limit = data.limit ? data.limit : 0
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    let query: any = {}
    if (data.active != null) {
      query.active = data.active
    }
    if (data.feature) {
      query.blog = data.feature
    }

    const count: number = await PermissionFeatureModel.countDocuments(query)
    const result = await PermissionFeatureModel.find(query)
      .select({
        _id: 1,
        feature: 1,
        active: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" }
      }).lean()
      .skip(skip)
      .limit(limit)
      .sort({ "createdAt": -1 })
      .lean()

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const setActivePermissionFeature = async (data: ISetActivePermissionFeature) => {
  try {
    const permissionFeatureInfo = await PermissionFeatureModel.findOne({
      _id: ObjectId(data.permissionFeatureId),
    }).lean()
    if (!permissionFeatureInfo) {
      throw `permissionFeatureId is not found`
    }

    const dateTime = new Date().getTime()
    const updatedPermissionFeature = await PermissionFeatureModel.findOneAndUpdate({
      _id: data.permissionFeatureId,
    }, {
      active: !permissionFeatureInfo.active,
      updatedAt: dateTime,
    }, {
      new: true
    })

    return {
      data: updatedPermissionFeature
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createPermissionFeature,
  updatePermissionFeature,
  deletePermissionFeature,
  getPermissionFeature,
  setActivePermissionFeature
}