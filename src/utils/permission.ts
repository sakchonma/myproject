import { FEATURE, PERMISSIONSTATUS } from "../consts/permission"
import PermissionModel from "../models/permission"

export const checkFeature = async (feature: String) => {
  if (!feature) {
    return true
  }
  let indexFeature = 0
  if (feature) {
    indexFeature = FEATURE.findIndex((type: any) => {
      return type.toString() === feature.toString()
    })
    if (indexFeature < 0) {
      return false
    }
  }
  return true
}

export const checkPermissionByFeature = async (representativeId: String, ownerId: String, feature: String) => {
  if (!representativeId || !ownerId || !feature) {
    return false
  }
  if (!await checkFeature(feature)) {
    throw `Invalid Feature`
  }
  const checkRepresentative = await PermissionModel.findOne({ representative: representativeId, profile: ownerId, feature: feature, status: PERMISSIONSTATUS[2] })
  if (checkRepresentative) {
    return true
  } else {
    return false
  }
}

export const GetAllOwnerIdByFeature = async (representativeId: String, feature: String) => {
  if (!await checkFeature(feature)) {
    throw `Invalid Feature`
  }
  const permissionData = await PermissionModel.find({ representative: representativeId, feature: feature })
  const arrayOwnerId = permissionData.map((permissionData: any) => { return permissionData.profile })
  return arrayOwnerId
}

export const checkPermissionStatus = (status: string) => {
  if (!status) {
    return true
  }
  let indexType = 0
  if (status) {
    indexType = PERMISSIONSTATUS.findIndex((s: any) => {
      return s.toString() === status.toString()
    })
    if (indexType < 0) {
      return false
    }
  }
  return true
}

export const checkFeatureArray = async (features: Array<string>) => {
  for (let i = 0; i < features.length; i++) {
    if (!await checkFeature(features[i])) {
      return false
    }
  }
  return true
}