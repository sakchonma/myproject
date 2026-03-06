import { contractsMarketplace } from "../web3"
import { getWeb3Provider } from "../multiChain"
import { sendTransaction, getTransactions, sendTransactionMultiChain } from "../../middlewares/sendTransaction"
import Web3 from "web3"

const createOffer = (
  _itemList: string,
  _offerTokenAddress: string,
  _offerPrice: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const offerPrice = Web3.utils.toWei(_offerPrice.toString(), 'ether')
      const _createOffer = contractsMarketplace
        .methods
        .createOffer(_itemList, _offerTokenAddress, offerPrice)
      const res = await sendTransaction(_createOffer, process.env.MARKETPLACE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

const setTokenInfo = (
  tokenAddress: string,
  fee: number,
  isTokenSupported: boolean
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const twoPrecisionFees = fee * 100
      const _setTokenInfo = contractsMarketplace
        .methods
        .setTokenInfo(tokenAddress, twoPrecisionFees, isTokenSupported)
      const res = await sendTransaction(_setTokenInfo, process.env.MARKETPLACE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

const setItemPerOfferCap = (
  item: number,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _setItemPerOfferCap = contractsMarketplace
        .methods
        .setItemPerOfferCap(item)
      const res = await sendTransaction(_setItemPerOfferCap, process.env.MARKETPLACE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getItemPerOfferCap = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getItemPerOfferCap = contractsMarketplace
        .methods
        .itemPerOfferCap()
      const res: any = await getTransactions(_getItemPerOfferCap, process.env.GACHAPON_ADDRESS)
      resolve(+res)
    } catch (err) {
      reject(err)
    }
  })
}

const adminFeesWithdraw = (
  tokenAddress: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _adminFeesWithdraw = contractsMarketplace
        .methods
        .adminFeesWithdraw(tokenAddress)
      const res = await sendTransaction(_adminFeesWithdraw, process.env.MARKETPLACE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const adminCancelOffer = (
  offerId: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _adminCancelOffer = contractsMarketplace
        .methods
        .adminCancelOffer(offerId)
      const res = await sendTransaction(_adminCancelOffer, process.env.MARKETPLACE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}
const setTokenInfoContract = (
  tokenAddress: string,
  twoPrecisionFees: number,
  isTokenSupported: boolean,
  chain: string,
  address: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      //Get web3 provider.
      const web3Provider = await getWeb3Provider(chain)

      //Initial setTokenInfo function
      const _setTokenInfo = contractsMarketplace
        .methods
        .setTokenInfo(tokenAddress, twoPrecisionFees, isTokenSupported)

      const res = await sendTransactionMultiChain(_setTokenInfo, address, web3Provider)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  createOffer,
  setTokenInfo,
  setItemPerOfferCap,
  getItemPerOfferCap,
  adminFeesWithdraw,
  adminCancelOffer,
  setTokenInfoContract
}