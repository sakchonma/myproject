import { sendTransaction, getTransactions } from "../../middlewares/sendTransaction"
import { contractsBloggingService } from "../web3"
import Web3 from 'web3'
import {
  loggerErrorService,
} from '../../middlewares/log'
import { web3 } from '../../helpers/web3'

const approveBlogCreate = (
  _blogId: string,
  _blogOwnerAddress: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _approveBlogCreate = contractsBloggingService
        .methods
        .approveBlogCreate(
          _blogId,
          _blogOwnerAddress
        )
      const res: any = await sendTransaction(_approveBlogCreate, process.env.BLOGING_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const batchCreateEvent = (
  eventList
) => {
  return new Promise(async (resolve, reject) => {
    try {
      let list = []
      for (let i = 0; i < eventList.length; i++) {
        list.push({
          eventId: eventList[i].eventName,
          eventReward: Web3.utils.toWei(eventList[i].rewardAmount.toString(), 'ether')
        })
      }
      const _batchCreateEvent = contractsBloggingService
        .methods
        .batchCreateEvent(list)
      const res: any = await sendTransaction(_batchCreateEvent, process.env.BLOGING_ADDRESS)
      resolve(res)
    } catch (err: any) {
      loggerErrorService("cal Error:" + (err.message ? err.message : err), "BATCH_CREATE_EVENT_CONTRACT")
      resolve(err)
    }
  })
}

const batchClaimBlogOwnerEventReward = (
  _userAddress: string,
  _eventIdList: Array<any>
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _batchClaimBlogOwnerEventReward = contractsBloggingService
        .methods
        .batchClaimBlogOwnerEventReward(
          _userAddress,
          _eventIdList
        )
      const res: any = await sendTransaction(_batchClaimBlogOwnerEventReward, process.env.BLOGING_ADDRESS)
      if (res && res.message == 'Returned error: execution reverted') {
        const decodedData = web3.eth.abi.decodeParameters(['uint256', 'string'], (res.data).slice(10))
        const returnMessage = `InvalidEvent(${decodedData['0']}, ${decodedData['1']})`
        res.message = returnMessage
      }
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const batchClaimBlogEventReward = (
  _blogId: string,
  _eventIdList: Array<any>
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _batchClaimBlogEventReward = contractsBloggingService
        .methods
        .batchClaimBlogEventReward(
          _blogId,
          _eventIdList
        )
      const res: any = await sendTransaction(_batchClaimBlogEventReward, process.env.BLOGING_ADDRESS)
      if (res && res.message == 'Returned error: execution reverted') {
        const decodedData = web3.eth.abi.decodeParameters(['uint256', 'string'], (res.data).slice(10))
        const returnMessage = `InvalidEvent(${decodedData['0']}, ${decodedData['1']})`
        res.message = returnMessage
      }
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const claimBlogDonation = (
  _blogId: string,
  _claimAmount: number,
  _fee: number,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const claimAmount = Web3.utils.toWei(_claimAmount.toString(), 'ether')
      const fee = Web3.utils.toWei(_fee.toString(), 'ether')

      const _claimBlogDonation = contractsBloggingService
        .methods
        .claimBlogDonation(
          _blogId,
          claimAmount,
          fee
        )
      const res: any = await sendTransaction(_claimBlogDonation, process.env.BLOGING_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getUserBlogPaidStatusList = (
  _userAddress: string,
  _blogIdList: Array<any>,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getUserBlogPaidStatusList = contractsBloggingService
        .methods
        .getUserBlogPaidStatusList(
          _userAddress,
          _blogIdList,
        )
      const res: any = await getTransactions(_getUserBlogPaidStatusList, process.env.BLOGING_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getBlogInfo = (
  _blogId: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getBlogInfo = contractsBloggingService
        .methods
        .getBlogInfo(_blogId)
      const res: any = await getTransactions(_getBlogInfo, process.env.BLOGING_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const setDonateFeeRate = (
  _donateFeeRate: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _setDonateFeeRate = contractsBloggingService
        .methods
        .setDonateFeeRate(
          _donateFeeRate
        )
      const res: any = await sendTransaction(_setDonateFeeRate, process.env.BLOGING_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const setPayFeeRate = (
  _payFeeRate: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _setPayFeeRate = contractsBloggingService
        .methods
        .setPayFeeRate(
          _payFeeRate
        )
      const res: any = await sendTransaction(_setPayFeeRate, process.env.BLOGING_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getDonateFeeRate = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getDonateFeeRate = contractsBloggingService
        .methods
        .donateFeeRate()
      const res: any = await getTransactions(_getDonateFeeRate, process.env.BLOGING_ADDRESS)
      const fee = res / 100
      resolve(fee)
    } catch (err) {
      resolve(err)
    }
  })
}

const getPayFeeRate = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getPayFeeRate = contractsBloggingService
        .methods
        .payFeeRate()
      const res: any = await getTransactions(_getPayFeeRate, process.env.BLOGING_ADDRESS)
      const fee = res / 100
      resolve(fee)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  approveBlogCreate,
  batchCreateEvent,
  batchClaimBlogOwnerEventReward,
  batchClaimBlogEventReward,
  claimBlogDonation,
  getUserBlogPaidStatusList,
  getBlogInfo,
  setDonateFeeRate,
  setPayFeeRate,
  getDonateFeeRate,
  getPayFeeRate
}