import {
  redisClient,
  promisify
} from "./redisClient"

import {
  loggerErrorService,
  loggerInfoServiceNoDiscord
} from '../middlewares/log'
import axios from "axios"
export const getCurrentPriceAPIPancakeSwapApi = async (symbol: String, tradingPair: String) => {
  const symbolToUpper = symbol.toUpperCase()
  const tradingPairToUpper = tradingPair.toUpperCase()
  const startAt = new Date().toISOString().split('T')[0]
  const tickerQuery = `{
    ethereum(network: bsc) {
      dexTrades(
        options: {desc: ["block.height","tradeIndex"], limit: 1}
        exchangeName: {in: ["Pancake", "Pancake v2"]}
        baseCurrency: {in: ["${symbolToUpper}"]}
        quoteCurrency: {in: ["${tradingPairToUpper}"]}
        date: {since: "${startAt}"}
      ) {
        transaction {
          hash
        }
        tradeIndex
        smartContract {
          address {
            address
          }
          contractType
          currency {
            name
          }
        }
        tradeIndex
        block {
          height
        }
        baseCurrency {
          symbol
          address
        }
        quoteCurrency {
          symbol
          address
        }
        quotePrice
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
  }
  `
  const opts = {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": process.env.BITQUERY_API_KEY
    },
  }
  const body = JSON.stringify({
    query: tickerQuery
  })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/pancakeswap.png'
  return await axios
    .post('https://graphql.bitquery.io/', body, opts)
    .then((resp: any) => {
      const price: any = resp.data.data.ethereum.dexTrades
      return price.length > 0 ? {
        symbol: symbolPair,
        buy: price[0].quotePrice,
        sell: "",
        changeRate: (((+price[0].close_price - price[0].open_price) / price[0].open_price) * 100).toString(),
        changePrice: (+price[0].close_price - price[0].open_price).toString(),
        high: price[0].maximum_price.toString(),
        low: price[0].minimum_price.toString(),
        vol: price[0].baseAmount.toString(),
        volValue: price[0].quoteAmount.toString(),
        last: price[0].close_price.toString(),
        exchangeImg: exchangeImg,
        time: new Date().getTime()
      } : {
        exchangeImg: exchangeImg,
        symbol: symbolPair
      }
    })
    .catch((err) => {
      return false
    })
}
export const getCurrentPriceAPIPancakeSwap = async (symbol: String, tradingPair: String) => {
  try {
    const pair = `pancakeswap_${symbol}-${tradingPair}`
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync(pair)
    if (redisPrice === null) {
      const response = await getCurrentPriceAPIPancakeSwapApi(symbol, tradingPair)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(pair, 3600, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + pair + ' success',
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
export const getCurrentPriceAPIQuickSwapApi = async (symbol: String, tradingPair: String) => {
  const symbolToUpper = symbol.toUpperCase()
  const tradingPairToUpper = tradingPair.toUpperCase()
  const startAt = new Date().toISOString().split('T')[0]
  const tickerQuery = `{
    ethereum(network: matic) {
      dexTrades(
        options: {desc: ["block.height", "tradeIndex"], limit: 1}
        exchangeName: {is: "QuickSwap"}
        baseCurrency: {in: ["${symbolToUpper}"]}
        quoteCurrency: {in: ["${tradingPairToUpper}"]}
        date: {since: "${startAt}"}
      ) {
        transaction {
          hash
        }
        tradeIndex
        smartContract {
          address {
            address
          }
          contractType
          currency {
            name
          }
        }
        tradeIndex
        block {
          height
        }
        baseCurrency {
          symbol
          address
        }
        quoteCurrency {
          symbol
          address
        }
        quotePrice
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
  }
  `
  const opts = {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": process.env.BITQUERY_API_KEY
    },
  }
  const body = JSON.stringify({
    query: tickerQuery
  })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/quickswap.png'
  return await axios
    .post('https://graphql.bitquery.io/', body, opts)
    .then((resp: any) => {
      const price: any = resp.data.data.ethereum.dexTrades
      return price.length > 0 ? {
        symbol: symbolPair,
        buy: price[0].quotePrice,
        sell: "",
        changeRate: (((+price[0].close_price - price[0].open_price) / price[0].open_price) * 100).toString(),
        changePrice: (+price[0].close_price - price[0].open_price).toString(),
        high: price[0].maximum_price.toString(),
        low: price[0].minimum_price.toString(),
        vol: price[0].baseAmount.toString(),
        volValue: price[0].quoteAmount.toString(),
        last: price[0].close_price.toString(),
        exchangeImg: exchangeImg,
        time: new Date().getTime()
      } : {
        symbol: symbolPair,
        exchangeImg: exchangeImg,
      }
    })
    .catch((err) => {
      return false
    })
}
export const getCurrentPriceAPIQuickSwap = async (symbol: String, tradingPair: String) => {
  try {
    const pair = `quickswap_${symbol}-${tradingPair}`
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync(pair)
    if (redisPrice === null) {
      const response = await getCurrentPriceAPIQuickSwapApi(symbol, tradingPair)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(pair, 3600, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + pair + ' success',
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

