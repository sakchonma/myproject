import {
  redisClient,
  promisify
} from "../helpers/redisClient"
import Web3 from 'web3'
import {
  loggerInfoServiceNoDiscord
} from "../middlewares/log"
import IcoTempTeamAndAdvisorModel from "../models/icoTempTeamAndAdvisor"
import IcoTeamAndAdvisorModel from "../models/icoTeamAndAdvisor"
import {
  getCalculateWithdrawAmount,
  getUsersIco,
  totalBuyingLimitIco,
  totalStableCoinFromContract
} from "../helpers/contract/ico"
import { getBalance } from "../helpers/contract/balanceVaultV2"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const getTotalBuyingLimit = async (icoId: string, profile: string, addressTokenIco: string) => {
  const getAsync = promisify(redisClient.get).bind(redisClient),
    redisTotalBuying = await getAsync('icoowner_ico_' + icoId + '_BuyingLimit_' + profile)
  let result = null
  if (redisTotalBuying === null) {
    const response = await totalBuyingLimitIco(addressTokenIco)
    if (response) {
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync('icoowner_ico_' + icoId + '_BuyingLimit_' + profile, 120, JSON.stringify(response))
      loggerInfoServiceNoDiscord(
        'SET ' + 'icoowner_ico_' + icoId + '_BuyingLimit_' + profile + ' success',
        'RADIS'
      )
      result = response
    } else {
      result = "0"
    }
  } else {
    result = JSON.parse(redisTotalBuying)
  }
  return result
}

const getMyIcoFromRedis = async (icoId: string, profile: string, icoAddress: string, address) => {
  let result
  const getAsync = promisify(redisClient.get).bind(redisClient),
    redisGetMyIco = await getAsync('myico_ico_' + icoId + '_' + profile)
  if (redisGetMyIco === null) {
    let response: any = await getUsersIco(icoAddress, address)
    const responseCalculateWithdrawAmount: any = await getCalculateWithdrawAmount(icoAddress, address)
    if (response) {
      result = {
        stableCoinAmount: +Web3.utils.fromWei(response[0]),
        tokenAmount: +Web3.utils.fromWei(response[1]),
        withdrawnAmount: +Web3.utils.fromWei(response[2]),
        canWithdraw: +Web3.utils.fromWei(responseCalculateWithdrawAmount)
      }
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync('myico_ico_' + icoId + '_' + profile, 120, JSON.stringify(result))
      loggerInfoServiceNoDiscord(
        'SET ' + 'myico_ico_' + icoId + '_' + profile + ' success',
        'RADIS'
      )

    } else {
      result = {
        stableCoinAmount: 0,
        tokenAmount: 0,
        withdrawnAmount: 0,
        canWithdraw: 0
      }
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync('myico_ico_' + icoId + '_' + profile, 120, JSON.stringify(result))
      loggerInfoServiceNoDiscord(
        'SET ' + 'myico_ico_' + icoId + '_' + profile + ' success',
        'RADIS'
      )
    }
  } else {
    const myIcoToJson = JSON.parse(redisGetMyIco)
    result = {
      stableCoinAmount: myIcoToJson.stableCoinAmount,
      tokenAmount: myIcoToJson.tokenAmount,
      withdrawnAmount: myIcoToJson.withdrawnAmount,
      canWithdraw: myIcoToJson.canWithdraw,
    }
  }
  return result
}

const updateTeamAndAdvisorIndex = async (icoTempId, inputIndex, updateTempId = null) => {
  try {
    //Find temp team and advisor Id exclude updateIcoId
    const tempTeamResult = await IcoTempTeamAndAdvisorModel
      .find({ icoTemp: icoTempId, _id: { $ne: updateTempId } })
      .sort({ index: 1 })
      .select({ index: 1 })
      .lean()
    const date = new Date()
    // Variable for sync team and advisor Id
    let teamResult = []
    if (tempTeamResult.length > 0) {
      const updateBulk = IcoTempTeamAndAdvisorModel.collection.initializeUnorderedBulkOp()
      for (let i = 0; i < tempTeamResult.length; i++) {
        // Less than inputIndex increase by 1
        if (i + 1 < inputIndex) {
          updateBulk.find({ _id: ObjectId(tempTeamResult[i]._id) }).updateOne({ $set: { index: i + 1, updatedAt: date } });
          teamResult.push({ _id: tempTeamResult[i]._id, index: i + 1 })
        } else if (i + 1 >= inputIndex) {
          // Equal or More than inputIndex increase by 2
          updateBulk.find({ _id: ObjectId(tempTeamResult[i]._id) }).updateOne({ $set: { index: i + 2, updatedAt: date } });
          teamResult.push({ _id: tempTeamResult[i]._id, index: i + 2 })
        }
      }

      await updateBulk.execute();
    }
    //Sync to IcoTeamAndAdvisor
    if (teamResult.length > 0) {
      const updateTeamBulk = IcoTeamAndAdvisorModel.collection.initializeUnorderedBulkOp()
      for (let i = 0; i < teamResult.length; i++) {
        updateTeamBulk.find({ icoTempTeamAndAdvisor: ObjectId(teamResult[i]._id) }).updateOne({ $set: { index: teamResult[i].index, updatedAt: date } });
      }

      await updateTeamBulk.execute();
    }
    return true
  } catch (error) {
    throw error
  }
}

const getTotalStableCoin = async (icoId: string, profile: string, icoAddress: string) => {
  const getAsync = promisify(redisClient.get).bind(redisClient),
    redisTotalStableCoin = await getAsync('icoowner_ico_' + icoId + '_StableCoin_' + profile)
  let result = null
  if (redisTotalStableCoin === null) {
    const response = await totalStableCoinFromContract(icoAddress)
    if (response) {
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync('icoowner_ico_' + icoId + '_StableCoin_' + profile, 120, JSON.stringify(response))
      loggerInfoServiceNoDiscord(
        'SET ' + 'icoowner_ico_' + icoId + '_StableCoin_' + profile + ' success',
        'RADIS'
      )
      result = response
    } else {
      result = "0"
    }
  } else {
    result = JSON.parse(redisTotalStableCoin)
  }
  return result
}

const getIcoFromContractAndRedis = async (icoId: string, icoAddress: string) => {
  let result = {
    stableCoinAmount: "0"
  }
  const getAsync = promisify(redisClient.get).bind(redisClient),
    redisGetIco = await getAsync('icoList_ico_' + icoId)
  if (redisGetIco === null) {
    const responseTotalStableCoin: any = await totalStableCoinFromContract(icoAddress)
    if (responseTotalStableCoin) {
      result.stableCoinAmount = responseTotalStableCoin
    }
    const setAsync = promisify(redisClient.setex).bind(redisClient)
    await setAsync('icoList_ico_' + icoId, 120, JSON.stringify(result))
    loggerInfoServiceNoDiscord(
      'SET ' + 'icoList_ico_' + icoId + '_' + ' success',
      'REDIS'
    )
  } else {
    const myIcoToJson = JSON.parse(redisGetIco)
    result = {
      stableCoinAmount: myIcoToJson.stableCoinAmount
    }
  }
  return result
}

const isEnoughBalance = async (address, fee) => {

  const balance: any = await getBalance(address)
  const FEE_WEI: any = Web3.utils.toWei(fee.toString(), 'ether')
  const FEE_BN: any = Web3.utils.toBN(FEE_WEI)

  const diffBalance = Web3.utils.toBN(balance).cmp(FEE_BN)
  if (diffBalance == -1) {
    return false
  }
  return true
}

export {
  getTotalBuyingLimit,
  getMyIcoFromRedis,
  updateTeamAndAdvisorIndex,
  getTotalStableCoin,
  getIcoFromContractAndRedis,
  isEnoughBalance
}
