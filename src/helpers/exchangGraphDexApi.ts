import axios from "axios"
import {
  IExchangeGraph,
} from "../types/exchange"
import {
  redisClient,
  promisify
} from "./redisClient"

import {
  loggerErrorService,
  loggerInfoServiceNoDiscord
} from '../middlewares/log'
export const getCurrentPriceAPIPancakeSwapAPI= async (data: IExchangeGraph) => {
  const symbol = data.symbol.toUpperCase()
  const tradingPair = data.tradingPair.toUpperCase()
  const startAt = new Date(+data.startAt*1000).toISOString().split('T')[0]
  const endAt = new Date(+data.endAt*1000).toISOString().split('T')[0]
  let query = `{
    ethereum(network: bsc) {
      dexTrades(
        options: {asc: "timeInterval.day"}
        date: {since: "${startAt}", till: "${endAt}"}
        exchangeName: {in: ["Pancake", "Pancake v2"]}
        baseCurrency: {in: ["${symbol}"]}
        quoteCurrency: {in: ["${tradingPair}"]}
      ) {
        timeInterval {
          day(count: 1)
        }
        baseCurrency {
          symbol
          address
          decimals
          name
        }
        baseAmount
        quoteCurrency {
          symbol
          address
        }
        quoteAmount
        trades: count
        quotePrice
        maximum_price: quotePrice(calculate: maximum)
        minimum_price: quotePrice(calculate: minimum)
        open_price: minimum(of: block, get: quote_price)
        close_price: maximum(of: block, get: quote_price)
      }
    }
  }`
  const opts = {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": process.env.BITQUERY_API_KEY
    },
  }
  const body = JSON.stringify({
    query
  })

  return await axios
  .post('https://graphql.bitquery.io/', body, opts)
  .then((resp: any) => {
    const price: any = resp.data.data.ethereum.dexTrades
    let dataGraph = []
    for (let index = 0; index < price.length; index++) {
      dataGraph.push({
        starttime: (new Date(price[index].timeInterval.day)).getTime(),
        priceOpening: price[index].open_price.toString(),
        priceClosing: price[index].close_price.toString(),
        priceHighest: price[index].maximum_price.toString(),
        priceLowest: price[index].minimum_price.toString(),
        transactionVolume: price[index].baseAmount.toString(),
        transactionAmount: price[index].quoteAmount.toString(),
      })
    }
    return dataGraph
  })
  .catch((err) => {
    return false
  })
}
export const getCurrentPriceAPIPancakeSwap = async (data: IExchangeGraph) => {
  try {
    const startDate = new Date(+data.startAt*1000).toISOString().split('T')[0]
    const endDate = new Date(+data.endAt*1000).toISOString().split('T')[0]
    const pairGraph = `${data.name}_${data.symbol}-${data.tradingPair}_${startDate}_${endDate}_Graph`
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync(pairGraph)
    if (redisPrice === null) {
      const response = await getCurrentPriceAPIPancakeSwapAPI(data)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(pairGraph, 3600, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + pairGraph + ' success',
          'RADIS'
        )
        return response;
      } else {
        throw `Get data exchange graph symbol error`
      }
    }
    return JSON.parse(redisPrice)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}
export const getCurrentPriceAPIQuickSwapAPI= async (data: IExchangeGraph) => {
  const symbol = data.symbol.toUpperCase()
  const tradingPair = data.tradingPair.toUpperCase()
  const startAt = new Date(+data.startAt*1000).toISOString().split('T')[0]
  const endAt = new Date(+data.endAt*1000).toISOString().split('T')[0]
  let query = `{
    ethereum(network: matic) {
      dexTrades(
        options: {asc: "timeInterval.day"}
        date: {since: "${startAt}", till: "${endAt}"}
        exchangeName: {is: "QuickSwap"}
        baseCurrency: {in: ["${symbol}"]}
        quoteCurrency: {in: ["${tradingPair}"]}
      ) {
        timeInterval {
          day(count: 1)
        }
        baseCurrency {
          symbol
          address
          decimals
          name
        }
        baseAmount
        quoteCurrency {
          symbol
          address
        }
        quoteAmount
        trades: count
        quotePrice
        maximum_price: quotePrice(calculate: maximum)
        minimum_price: quotePrice(calculate: minimum)
        open_price: minimum(of: block, get: quote_price)
        close_price: maximum(of: block, get: quote_price)
      }
    }
  }`
  const opts = {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": process.env.BITQUERY_API_KEY
    },
  }
  const body = JSON.stringify({
    query
  })

  return await axios
  .post('https://graphql.bitquery.io/', body, opts)
  .then((resp: any) => {
    const price: any = resp.data.data.ethereum.dexTrades
    let dataGraph = []
    for (let index = 0; index < price.length; index++) {
      dataGraph.push({
        starttime: (new Date(price[index].timeInterval.day)).getTime(),
        priceOpening: price[index].open_price.toString(),
        priceClosing: price[index].close_price.toString(),
        priceHighest: price[index].maximum_price.toString(),
        priceLowest: price[index].minimum_price.toString(),
        transactionVolume: price[index].baseAmount.toString(),
        transactionAmount: price[index].quoteAmount.toString(),
      })
    }
    return dataGraph
  })
  .catch((err) => {
    return false
  })
}
export const getCurrentPriceAPIQuickSwap = async (data: IExchangeGraph) => {
  try {
    const startDate = new Date(+data.startAt*1000).toISOString().split('T')[0]
    const endDate = new Date(+data.endAt*1000).toISOString().split('T')[0]
    const pairGraph = `${data.name}_${data.symbol}-${data.tradingPair}_${startDate}_${endDate}_Graph`
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync(pairGraph)
    if (redisPrice === null) {
      const response = await getCurrentPriceAPIQuickSwapAPI(data)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(pairGraph, 3600, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + pairGraph + ' success',
          'RADIS'
        )
        return response;
      } else {
        throw `Get data exchange graph symbol error`
      }
    }
    return JSON.parse(redisPrice)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}
