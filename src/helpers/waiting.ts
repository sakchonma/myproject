import {
  redisClient,
  promisify
} from "./redisClient"
import {
  loggerErrorService,
  loggerInfoServiceNoDiscord
} from '../middlewares/log'
import {
  switchExchangeUrlTest
} from '../helpers/exchange'

const getPriceRedis = async (symbol: string, tradingPair: string, name: string) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync('marketplace_' + name + '_' + symbol + '_' + tradingPair)
    if (redisPrice === null) {
      const response = await switchExchangeUrlTest({ symbol, tradingPair, name })
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync('marketplace_' + name + '_' + symbol + '_' + tradingPair, 60, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + 'marketplace_' + name + '_' + symbol + '_' + tradingPair + ' success',
          'RADIS'
        )
        return response;
      } else {
        throw `Get data exchange sysbol error`
      }
    }
    return JSON.parse(redisPrice)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}

export {
  getPriceRedis
}