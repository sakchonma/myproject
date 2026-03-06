import { getTransactions, sendTransaction } from "../../middlewares/sendTransaction"
import { web3 } from "../web3"
import abiICOService from "../../abi/ICO.json"
import { AbiItem } from "web3-utils"

const totalBuyingLimitIco = (
  _icoAddress: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _totalBuyingLimit = new web3.eth.Contract(
        abiICOService.abi as AbiItem[],
        _icoAddress
      )
        .methods
        .totalBuyingLimit()
      const res: any = await getTransactions(_totalBuyingLimit, _icoAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getUsersIco = (
  _addressTokenIco: string,
  _address: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _users = new web3.eth.Contract(
        abiICOService.abi as AbiItem[],
        _addressTokenIco
      )
        .methods
        .users(_address)
      const res: any = await getTransactions(_users, _addressTokenIco)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getCalculateWithdrawAmount = (
  _addressTokenIco: string,
  _userAddress: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _calculateWithdrawAmount = new web3.eth.Contract(
        abiICOService.abi as AbiItem[],
        _addressTokenIco
      )
        .methods
        .calculateWithdrawAmount(_userAddress)
      const res: any = await getTransactions(_calculateWithdrawAmount, _addressTokenIco)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const totalStableCoinFromContract = (
  _icoAddress: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _totalStableCoin = new web3.eth.Contract(
        abiICOService.abi as AbiItem[],
        _icoAddress
      )
        .methods
        .totalStableCoin()
      const res: any = await getTransactions(_totalStableCoin, _icoAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const increaseTime = (
  icoAddress: string,
  time: number
) => {
  return new Promise(async (resolve, reject) => {
    try {

      const _increaseTime = new web3.eth.Contract(
        abiICOService.abi as AbiItem[],
        icoAddress
      )
        .methods
        .increaseTime(time)
      const res: any = await sendTransaction(_increaseTime, icoAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  totalBuyingLimitIco,
  getUsersIco,
  getCalculateWithdrawAmount,
  totalStableCoinFromContract,
  increaseTime
}