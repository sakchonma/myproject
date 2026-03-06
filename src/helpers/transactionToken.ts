import {
  redisClient,
  promisify
} from "./redisClient"
import {
  loggerErrorService,
  loggerInfoServiceNoDiscord,
} from '../middlewares/log'
import { Schema, Types, ObjectId } from "mongoose"
import transactionTokenModel from '../models/transactionToken'
import ProjectModel from "../models/project"
import ChainModel from "../models/chain"
import {
  ONCHAIN
} from "../consts/tokenHolder"
import axios from "axios"
import e from "express"

export const getListTokenDay = async (chainId: Number, token: String, page: Number) => {
  const url: string =
    `https://api.covalenthq.com/v1/${chainId}/address/${token}/transactions_v2/?format=JSON&no-logs=true&key=ckey_e6e5cfd489f5437da10edd1bc70&page-number=${page}&page-size=1000`
  return await axios
    .get(url)
    .then((response: any) => {
      const listTransaction = response.data.data.items
      return listTransaction
    })
    .catch((err) => {
      return []
    })
}

export const countTransactionPerDay = async (
  chainId: Number,
  token: String,
  day: Number,
) => {
  try {
    const dateNow = new Date().setHours(0, 0, 0, 0)
    let endDate = (new Date(dateNow).getTime()) + (24 * 60 * 60 * 1000)
    let startDate = endDate - (+day * 24 * 60 * 60 * 1000)
    let startPerDay = endDate - (24 * 60 * 60 * 1000)
    let page = 0
    let countTranMulti = 0
    let saveRoundError = []
    const stopTime = (new Date(dateNow).getTime()) + (10 * 60 * 1000)
    while (endDate > startDate) {
      const listTransaction = await radisCountTransactionPerDay(chainId, token, page)

      startPerDay = endDate < startPerDay ? startPerDay - (24 * 60 * 60 * 1000) : startPerDay
      let lastEndTime = 0
      if (listTransaction.length) {
        listTransaction.sort(function (a, b) {
          return a.block_signed_at - b.block_signed_at;
        })
        for (let index = 0; index < listTransaction.length; index++) {

          const countTran = listTransaction.filter(transac =>
            new Date(transac.block_signed_at).getTime() >= startDate
            && new Date(transac.block_signed_at).getTime() < endDate
            && new Date(transac.block_signed_at).getTime() > startPerDay)
          countTranMulti = countTranMulti + countTran.length

          const indexLastTime = listTransaction.findIndex((transac: any) => {
            return new Date(transac.block_signed_at).getTime() == new Date(countTran[countTran.length - 1].block_signed_at).getTime()
          })
          const countTranLastTime = listTransaction.filter(transac =>
            new Date(transac.block_signed_at).getTime() == new Date(countTran[countTran.length - 1].block_signed_at).getTime())
          if (!saveRoundError[index] && index != 0) {
            saveRoundError[index] = 1
          }
          if (countTran.length >= 1000 || indexLastTime + countTranLastTime.length >= 1000) {
            index = 1000
            lastEndTime = new Date(listTransaction[listTransaction.length - 1].block_signed_at).getTime()
            break
          } else {
            index = indexLastTime + countTranLastTime.length
            lastEndTime = new Date(listTransaction[indexLastTime + countTranLastTime.length].block_signed_at).getTime()
            if (!saveRoundError[index] && index != 0) {
              saveRoundError[index] = 1
            }
            saveRoundError[index] = saveRoundError[index] + 1
            if (saveRoundError[index] > 15) {
              endDate = startDate
              saveRoundError[index] = 0
              break
            }
          }
          if (startPerDay < startDate) {
            endDate = lastEndTime ? lastEndTime : startDate
            break
          }
          if (lastEndTime < startPerDay) {
            if (!countTran.length) {
              endDate = startDate
              break
            }
            loggerInfoServiceNoDiscord("update transaction chainId: " + chainId + " token: " + token + " count:" + countTranMulti, "JOBS")
            const checkTran = await transactionTokenModel.findOne({
              datetime: (new Date(+startPerDay)).toJSON().split("T")[0],
              chainId: chainId,
              token: token
            })
            if (checkTran) {
              await transactionTokenModel.findOneAndUpdate({
                datetime: (new Date(+startPerDay)).toJSON().split("T")[0],
                chainId: chainId,
                token: token
              }, {
                countTransaction: countTranMulti ? countTranMulti : 0,
                updatedAt: dateNow,
              })
            } else {
              const newTran = new transactionTokenModel({
                datetime: (new Date(+startPerDay)).toJSON().split("T")[0],
                chainId: chainId,
                token: token,
                countTransaction: countTranMulti ? countTranMulti : 0,
                createdAt: new Date().getTime(),
                updatedAt: dateNow,
              })
              await newTran.save()
            }
            countTranMulti = 0
            endDate = lastEndTime
            startPerDay = startPerDay - (24 * 60 * 60 * 1000)
          }
          saveRoundError[index] = saveRoundError[index] + 1
          if (saveRoundError[index] > 15) {
            endDate = startDate
            saveRoundError[index] = 0
            break
          }
          const checkTime = (new Date(dateNow).getTime())
          if (checkTime > stopTime) {
            endDate = startDate
            loggerInfoServiceNoDiscord(
              'STOP TIME:' + chainId + "-" + token + "-" + page,
              'STOPTRANSACTION'
            )
            break
          }
          //end loop
        }
        page++
      } else {
        page++
        const tryCheck = await radisCountTransactionPerDay(chainId, token, page)
        if (!tryCheck.length) {
          endDate = startDate
        }
        if (page >= 15) {
          endDate = startDate
        }
      }
      if (page >= 15) {
        endDate = startDate
      }
      const checkTime = (new Date(dateNow).getTime())
      if (checkTime > stopTime) {
        endDate = startDate
        loggerInfoServiceNoDiscord(
          'STOP TIME:' + chainId + "-" + token + "-" + page,
          'STOPTRANSACTION'
        )
        break
      }
    }
    const arrayActiveObj = await transactionTokenModel.find({
      datetime: {
        $gte: new Date(+startDate)
      },
      chainId: chainId,
      token: token
    }, {
      countTransaction: 1,
      datetime: 1,
      chainId: 1,
      token: 1
    })
    return arrayActiveObj
  } catch (error) {
    return error
  }
}

export const radisCountTransactionPerDay = async (
  chainId: Number,
  token: String,
  page: Number
) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisGraph = await getAsync(chainId + "_" + token + "_" + page)
    if (redisGraph === null) {
      const response = await getListTokenDay(chainId, token, page)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(chainId + "_" + token + "_" + page, 100000, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + chainId + "_" + token + ' success',
          'RADIS'
        )
        return response
      } else {
        throw `Get data TramsactionPerDay error`
      }
    }
    return JSON.parse(redisGraph)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}

export const jobTransaction = async (
) => {
  try {
    const projectData: any = await ProjectModel.find({}, {
      onChain: 1,
      addressToken: 1,
      onChainId: 1
    }).populate({
      path: 'onChainId',
      select: 'chainId'
    })
    let arrayAddress = []
    for (let index = 0; index < projectData.length; index++) {
      let chainId = null
      if (projectData[index].onChainId) {
        chainId = projectData[index].onChainId.chainId
      } else {
        const foundChainId = await ChainModel.findOne({
          name: { $regex: new RegExp(`^${projectData[index].onChain}$`), $options: 'i' }
        }).select({
          chainId: 1
        }).lean()
        if (foundChainId) {
          chainId = foundChainId.chainId
        }
      }
      if (chainId) {
        const indexRole = arrayAddress.findIndex((addressOne: any) => {
          return addressOne.addressToken.toString() === projectData[index].addressToken.toString()
        })
        if (indexRole < 0) {
          await countTransactionPerDay(
            chainId,
            projectData[index].addressToken,
            7)
          arrayAddress.push({
            chainId: chainId,
            addressToken: projectData[index].addressToken
          })
        }
      } else {
        loggerErrorService('chainID error', 'JOBS')
      }
    }
    return true
  } catch (error) {
    loggerErrorService('jobTransaction:' + error, 'JOBS')
  }
}