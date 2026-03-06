import axios from "axios"
import {
  redisClient,
  promisify
} from "./redisClient"

import {
  loggerErrorService,
  loggerInfoServiceNoDiscord
} from '../middlewares/log'

export const getTokenHolderApi = async (chainId: Number, token: String, page: Number, limit: Number) => {
  const COVALENTHQ_KEY = process.env.COVALENTHQ_KEY || null

  let holders = []
  let has_more = false
  if (!COVALENTHQ_KEY) {
    return { holders, has_more }
  }
  const url: string =
    `https://api.covalenthq.com/v1/${chainId}/tokens/${token}/token_holders/?key=${COVALENTHQ_KEY}&format=JSON&page-number=${page}&page-size=${limit}`
  return await axios
    .get(url)
    .then((response: any) => {
      has_more = response.data.data.pagination.has_more
      const holderList = response.data.data.items
      for (let index = 0; index < holderList.length; index++) {
        holders.push({
          address: holderList[index].address,
          balance: (holderList[index].balance / Math.pow(10, holderList[index].contract_decimals)).toString(),
          percentage: ((holderList[index].balance / holderList[index].total_supply) * 100).toString(),
        })
      }
      return { holders, has_more }
    })
    .catch((err) => {
      return { holders, has_more }
    })
}

export const getTokenHolderWhalesAndInvestorsApi = async (chainId: Number, token: String, page: Number, limit: Number) => {

  let holdersWhales = []
  let holdersInvestor = []
  let countPercentWhales = 0
  let countPercentInvestor = 0
  let countPercentDetail = 0

  const COVALENTHQ_KEY = process.env.COVALENTHQ_KEY || null
  if (!COVALENTHQ_KEY) {
    return { holdersWhales, holdersInvestor, countPercentWhales, countPercentInvestor, countPercentDetail }
  }
  const url: string =
    `https://api.covalenthq.com/v1/${chainId}/tokens/${token}/token_holders/?key=${COVALENTHQ_KEY}&format=JSON&page-number=${page}&page-size=${limit}`
  return await axios
    .get(url)
    .then((response: any) => {
      const holderList = response.data.data.items
      holdersWhales = []
      holdersInvestor = []
      countPercentWhales = 0
      countPercentInvestor = 0
      for (let index = 0; index < holderList.length; index++) {
        const percentage = +((holderList[index].balance / holderList[index].total_supply) * 100).toString()
        if (percentage > 1) {
          holdersWhales.push({
            address: holderList[index].address,
            balance: (holderList[index].balance / Math.pow(10, holderList[index].contract_decimals)).toString(),
            percentage: percentage,
          })
          countPercentWhales += percentage
        }
        else if (percentage <= 1 && percentage >= 0.1) {
          holdersInvestor.push({
            address: holderList[index].address,
            balance: (holderList[index].balance / Math.pow(10, holderList[index].contract_decimals)).toString(),
            percentage: percentage,
          })
          countPercentInvestor += percentage
        }
      }
      countPercentDetail = 100 - countPercentWhales - countPercentInvestor
      return { holdersWhales, holdersInvestor, countPercentWhales, countPercentInvestor, countPercentDetail }
    })
    .catch((err) => {
      return { holdersWhales, holdersInvestor, countPercentWhales, countPercentInvestor, countPercentDetail }
    })
}

export const getTokenHolderRedis = async (chainId: Number, token: String, page: Number, limit: Number) => {
  try {
    const tokenQuery = `tokenHolder_${chainId}-${token}-${page}-${limit}`
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync(tokenQuery)
    if (redisPrice === null) {
      const response = await getTokenHolderApi(chainId, token, page, limit)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(tokenQuery, 43200, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + tokenQuery + ' success',
          'RADIS'
        )
        return response;
      } else {
        throw `Get data exchange symbol error`
      }
    }
    return JSON.parse(redisPrice)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}
export const getTokenHolderWhalesAndInvestorsRedis = async (chainId: Number, token: String, page: Number, limit: Number) => {
  try {
    const tokenQuery = `tokenHolderWhalesAndInvestors_${chainId}-${token}-${page}-${limit}`
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync(tokenQuery)
    if (redisPrice === null) {
      const response = await getTokenHolderWhalesAndInvestorsApi(chainId, token, page, limit)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(tokenQuery, 43200, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + tokenQuery + ' success',
          'RADIS'
        )
        return response;
      } else {
        throw `Get data exchange symbol error`
      }
    }
    return JSON.parse(redisPrice)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}
