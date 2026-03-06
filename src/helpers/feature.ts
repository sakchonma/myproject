
import {
  FEATURES
} from "../consts/feature"
import {
  redisClient,
  promisify
} from "./redisClient"
import {
  loggerErrorService,
  loggerInfoServiceNoDiscord
} from "../middlewares/log"
import {
  prepareQuery
} from "./query"
import FeatureModel from "../models/feature"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

export const fetchFeatureId = async (feature: string) => {
  const featureData = await FeatureModel.findOne({ name: feature }).select({ _id: 1 }).lean()
    .select({ _id: 1 })
    .lean()

  return featureData ? featureData._id : null
}

export const getFeatureId = async (feature: string) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient)
    const redisKey = "Feature_" + feature
    const redisFeature = await getAsync(redisKey)
    if (redisFeature === null) {
      const response = await fetchFeatureId(feature)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(redisKey, 120, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + redisKey + ' success',
          'RADIS'
        )
      }
      return response;
    }
    return JSON.parse(redisFeature)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}

export const getGachaponFeatureId = async () => {
  return await getFeatureId(FEATURES.GACHAPON)
}
