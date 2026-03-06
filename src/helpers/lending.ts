
import {
  FEATURE
} from "../consts/feature"
import {
  EVENT_NAME,
  HISTORY_EVENTS,
  HISTORY_PAYMENT_EVENTS
} from "../consts/lending"
import {
  redisClient,
  promisify
} from "./redisClient"
import {
  loggerInfoServiceNoDiscord
} from "../middlewares/log"
import {
  IListCollaterals,
  IListCondition
} from "../types/lending"
import { getEventId } from "../helpers/event"
import mongoose from "mongoose"
import LendingCollateralModel from '../models/lendingCollateral'
import LendingConditionModel from '../models/lendingCondition'
import EventModel from '../models/event'
const ObjectId = mongoose.Types.ObjectId
import Web3 from 'web3'

export const getCreateAgreementEvent = async () => {
  return await getEventId(FEATURE[5], EVENT_NAME.createAgreement)
}

export const calculateInterest = async (loanPrincipal: string, apr: number) => {
  try {
    const loan = Web3.utils.toBN(loanPrincipal).mul(Web3.utils.toBN((apr * 100).toString()))
    const percentInterest = loan.div(Web3.utils.toBN(10000)).toString()
    return percentInterest
  }
  catch {
    throw "There is an error in the interest calculation."
  }
}

export const getAcceptAgreementEvent = async () => {
  return await getEventId(FEATURE[5], EVENT_NAME.acceptAgreement)
}

export const getCancelAgreementEvent = async () => {
  return await getEventId(FEATURE[5], EVENT_NAME.cancelAgreement)
}
export const getRejectAgreementEvent = async () => {
  return await getEventId(FEATURE[5], EVENT_NAME.rejectAgreement)
}

export const getPayInterestEvent = async () => {
  return await getEventId(FEATURE[5], EVENT_NAME.payInterest)
}

export const getFullRepaymentEvent = async () => {
  return await getEventId(FEATURE[5], EVENT_NAME.fullRepayment)
}
export const getForecloseEvent = async () => {
  return await getEventId(FEATURE[5], EVENT_NAME.loanForeclosed)
}

export const fetchListCollateral = async () => {
  try {

    // Build the initial query object
    let query: any = {}
    query.isDelete = false
    query.active = true
    query.isCollateral = false

    // Aggregate query
    let result = await LendingCollateralModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "chains",
          "localField": "chain",
          "foreignField": "_id",
          "as": "chain"
        },
      },
      { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "stablecoins",
          "localField": "currency",
          "foreignField": "_id",
          "as": "currency"
        },
      },
      { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "creator",
          "foreignField": "_id",
          "as": "owner"
        }
      },
      { "$unwind": { "path": "$owner", "preserveNullAndEmptyArrays": true } },
      {
        $project:
        {
          _id: 0,
          collateral: "$_id",
          owner: {
            id: "$owner._id",
            name: "$owner.name"
          },
          item: {
            chain: {
              id: {
                $toString: "$chain._id"
              },
              name: { $ifNull: ["$chain.name", null] },
              image: { $ifNull: ["$chain.image", null] },
            },
            currency: {
              id: {
                $toString: "$currency._id"
              },
              name: { $ifNull: ["$currency.symbol", null] },
              image: { $ifNull: ["$currency.image", null] },
            },
            itemAddress: '$itemAddress',
            tokenId: '$tokenId',
            tokenStandard: '$tokenStandard',
            amount: '$amount',
            name: '$name',
            description: '$description',
            urlImage: '$urlImage',
          },
          loanPrincipal: '$loanPrincipal',
          payment: {
            $map: {
              input: "$payment",
              as: "payment",
              in: {
                loanTerm: "$$payment.loanTerm",
                paymentFrequency: "$$payment.paymentFrequency",
                minApr: "$$payment.minApr",
                maxApr: "$$payment.maxApr"
              }
            }
          },
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" }
        }
      }
    ])

    // Return the result
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export const listCollateralRedis = async () => {
  try {
    let result = []
    const getAsync = promisify(redisClient.get).bind(redisClient)
    const redisKey = `collateral_list`
    const redisCollateralList = await getAsync(redisKey)
    if (redisCollateralList === null) {
      //Fetch collateral list
      result = await fetchListCollateral()
      //Set redis for collateral list
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync(redisKey, 30, JSON.stringify(result))
      loggerInfoServiceNoDiscord(
        'SET ' + `${redisKey} success`,
        'RADIS'
      )
    } else {
      result = JSON.parse(redisCollateralList)
    }
    return result
  }
  catch {
    return []
  }
}
export const filterAmount = (loanPrincipal, minLoanAmount, maxLoanAmount) => {
  try {
    // Filter minLoanAmount, maxLoanAmount
    if (minLoanAmount && maxLoanAmount) {
      return (parseFloat(loanPrincipal) >= parseFloat(minLoanAmount)) && (parseFloat(loanPrincipal) <= parseFloat(maxLoanAmount))
    } else if (minLoanAmount) {
      return parseFloat(loanPrincipal) >= parseFloat(minLoanAmount)
    } else if (maxLoanAmount) {
      return parseFloat(loanPrincipal) <= parseFloat(maxLoanAmount)
    }
    return true
  }
  catch {
    return true
  }
}
const fetchListCondition = async () => {
  try {
    // Build the initial query object
    let query: any = {}
    query.isDelete = false
    query.active = true

    // Aggregate query
    let result = await LendingConditionModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "chains",
          "localField": "chain",
          "foreignField": "_id",
          "as": "chain"
        },
      },
      { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "stablecoins",
          "localField": "currency",
          "foreignField": "_id",
          "as": "currency"
        },
      },
      { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "creator",
          "foreignField": "_id",
          "as": "creator"
        }
      },
      { "$unwind": { "path": "$creator", "preserveNullAndEmptyArrays": true } },
      {
        $project:
        {
          _id: 0,
          condition: "$_id",
          chain: {
            id: {
              $toString: "$chain._id"
            },
            name: { $ifNull: ["$chain.name", null] },
            image: { $ifNull: ["$chain.image", null] },
          },
          currency: {
            id: {
              $toString: "$currency._id"
            },
            name: { $ifNull: ["$currency.symbol", null] },
            image: { $ifNull: ["$currency.image", null] },
          },
          creator: {
            id: "$creator._id",
            name: "$creator.name",
            image: "$creator.image"
          },
          minAmount: "$minAmount",
          maxAmount: "$maxAmount",
          payment: "$payment",
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" }
        }
      }
    ])

    // Return the result
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export const listConditionRedis = async () => {
  try {
    let result = []
    const getAsync = promisify(redisClient.get).bind(redisClient)
    const redisKey = `lending_condition_list`
    const redisConditionList = await getAsync(redisKey)
    if (redisConditionList === null) {
      //Fetch condition list
      result = await fetchListCondition()
      //Set redis for condition list
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync(redisKey, 30, JSON.stringify(result))
      loggerInfoServiceNoDiscord(
        'SET ' + `${redisKey} success`,
        'RADIS'
      )
    } else {
      result = JSON.parse(redisConditionList)
    }
    return result
  }
  catch {
    return []
  }
}
export const isMinInRange = (minAmount, minLoanAmount) => {
  return parseFloat(minAmount) >= parseFloat(minLoanAmount)
}
export const isMaxInRange = (maxAmount, maxLoanAmount) => {
  return parseFloat(maxAmount) <= parseFloat(maxLoanAmount)
}
export const filterConditionAmount = (minAmount, maxAmount, minLoanAmount, maxLoanAmount) => {
  try {
    // Filter minLoanAmount, maxLoanAmount
    if (minLoanAmount && maxLoanAmount) {
      return isMinInRange(minAmount, minLoanAmount) && isMaxInRange(maxAmount, maxLoanAmount)
    } else if (minLoanAmount) {
      return isMinInRange(minAmount, minLoanAmount)
    } else if (maxLoanAmount) {
      return isMaxInRange(maxAmount, maxLoanAmount)
    }
    return true
  }
  catch {
    return true
  }
}
export const isValidHistoryEvent = async (eventId: string) => {
  try {
    const foundEvent = await EventModel.findOne({
      _id: eventId
    }).select({
      eventName: 1
    }).lean()

    if (!foundEvent) {
      return false
    }

    if (HISTORY_EVENTS.includes(foundEvent.eventName)) {
      return true
    }
    return false

  } catch {
    return false
  }
}
export const isValidHistoryPaymentEvent = async (eventId: string) => {
  try {
    const foundEvent = await EventModel.findOne({
      _id: eventId
    }).select({
      eventName: 1
    }).lean()

    if (!foundEvent) {
      return false
    }

    if (HISTORY_PAYMENT_EVENTS.includes(foundEvent.eventName)) {
      return true
    }
    return false

  } catch {
    return false
  }
} 