
import {
  FEATURE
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
import EventModel from "../models/event"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

export const fetchEventId = async (feature: string, eventName: string) => {
  const featureData = await FeatureModel.findOne({ name: feature })
    .select({ _id: 1 })
    .lean()

  if (!featureData) {
    return null
  }

  const eventData = await EventModel.findOne({
    feature: featureData._id,
    eventName: eventName
  }).select({ _id: 1 }).lean()

  return eventData ? ObjectId(eventData._id) : null
}

export const getEventId = async (feature: string, eventName: string) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient)
    const redisKey = "Event_" + feature + "_" + eventName
    const redisEvent = await getAsync(redisKey)
    if (redisEvent === null) {
      const response = await fetchEventId(feature, eventName)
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
    return JSON.parse(redisEvent)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}
