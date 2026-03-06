import {
  redisClient,
  promisify
} from "../helpers/redisClient"
import {
  loggerInfoServiceNoDiscord
} from "../middlewares/log"
import {
  poolStakeTotal,
  percentageFlexible
} from "../helpers/contract/stakedUPO"

const getPoolStakeTotal = async (stakedId: string, stakingAddress: string, abi: string) => {
  const getAsync = promisify(redisClient.get).bind(redisClient),
    redisPoolStakeTotal = await getAsync('stakedUPO_staked_' + stakedId)
  let result = null
  if (redisPoolStakeTotal === null) {
    const response = await poolStakeTotal(stakingAddress, abi)
    if (response) {
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync('stakedUPO_staked_' + stakedId, 120, JSON.stringify(response))
      loggerInfoServiceNoDiscord(
        'SET ' + 'stakedUPO_staked_' + stakedId + ' success',
        'RADIS'
      )
      result = response
    } else {
      result = 0
    }
  } else {
    result = JSON.parse(redisPoolStakeTotal)
  }
  return result
}

const getPercentage = async (stakedId: string, stakingAddress: string, abi: string) => {
  const getAsync = promisify(redisClient.get).bind(redisClient),
    redisPercentage = await getAsync('stakedUPO_percentage_' + stakedId)
  let result = null
  if (redisPercentage === null) {
    const response = await percentageFlexible(stakingAddress, abi)
    if (response) {
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync('stakedUPO_percentage_' + stakedId, 120, JSON.stringify(response))
      loggerInfoServiceNoDiscord(
        'SET ' + 'stakedUPO_percentage_' + stakedId + ' success',
        'RADIS'
      )
      result = response
    } else {
      result = 0
    }
  } else {
    result = JSON.parse(redisPercentage)
  }
  return (result / 100)
}

export {
  getPoolStakeTotal,
  getPercentage
}