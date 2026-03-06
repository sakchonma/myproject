import ProfileLocationModel from "../models/profileLocation"
import ProfileModel from "../models/profile"
import { IProfileLocationCreate } from "../types/profileLocation"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createProfileLocation = async (data: IProfileLocationCreate) => {
  try {
    const dateTime = new Date().getTime()
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) { throw `User with public address is not found` }

    const profileLocationData = await ProfileLocationModel.findOne({ profile: profileData._id }).lean()
    let returnData: any

    if (!profileLocationData) {
      const newProfileLocation: any = new ProfileLocationModel({
        profile: profileData._id,
        ip: data.ip,
        city: data.city,
        countryCode: data.countryCode,
        countryName: data.countryName,
        latitude: data.latitude,
        longitude: data.longitude,
        postal: data.postal,
        state: data.state,
        countryFlagEmoji: data.countryFlagEmoji,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await newProfileLocation.save()
      returnData = newProfileLocation
    } else {
      const updateProfileLocation = await ProfileLocationModel.findOneAndUpdate({
        profile: profileData._id
      }, {
        ip: data.ip,
        city: data.city,
        countryCode: data.countryCode,
        countryName: data.countryName,
        latitude: data.latitude,
        longitude: data.longitude,
        postal: data.postal,
        state: data.state,
        countryFlagEmoji: data.countryFlagEmoji,
        updatedAt: dateTime
      }, {
        new: true
      })
      returnData = updateProfileLocation
    }

    return {
      data: returnData
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createProfileLocation
}