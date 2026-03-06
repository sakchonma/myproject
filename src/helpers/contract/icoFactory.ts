import { sendTransactionMultiChain } from "../../middlewares/sendTransaction"
import Web3 from 'web3'
import icoTempModel from "../../models/icoTemp"
import { multiChain } from "../../helpers/multiChain"

const createICOContract = (
  _chain: string,
  _addressTokenStableCoin: string,
  _initialTokenAddress: string,
  _totalBuyingLimit: number,
  _rate: number,
  _startDate: number,
  _buyingLimit: number,
  _endDate: number,
  _paidPortions: Array<number>,
  _projectOwner: string,
  _feature: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const totalBuyingLimit = Web3.utils.toWei(_totalBuyingLimit.toString(), 'ether')
      const rate = Web3.utils.toWei(_rate.toString(), 'ether')
      const buyingLimit = Web3.utils.toWei(_buyingLimit.toString(), 'ether')
      const contract = await multiChain(_chain, _feature)
      const _createICOContract = contract.contractFactoryService
        .methods
        .createICOContract(
          _addressTokenStableCoin,
          _initialTokenAddress,
          totalBuyingLimit,
          rate,
          buyingLimit,
          _startDate,
          _endDate,
          _paidPortions,
          _projectOwner
        )
      const res: any = await sendTransactionMultiChain(_createICOContract, contract.factoryAddress, contract.web3)
      if (res) {
        res.icoAddress = res.logs[0].address
      }
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const subscriptIco = (icoTempId) => {
  return new Promise(async (resolve, reject) => {
    try {
      // const topic = Web3.utils.keccak256("ICOContractCreated")
      const topic = process.env.TOPIC_ADDRESS || ''
      const socketAddress = process.env.MUMBAI_SOCKET || ''
      const web3Socket = new Web3(new Web3.providers.WebsocketProvider(socketAddress))
      const subscription = web3Socket.eth.subscribe('logs', {
        address: process.env.ICO_FACTORY_ADDRESS,
        topics: [topic]
      }, async function (error, result: any) {
        if (error) {
          reject(error)
        }
        if (result) {
          const topicAddress = result.topics[1].replace("0x000000000000000000000000", "0x")
          const updateIco = await icoTempModel.findOneAndUpdate(
            { _id: icoTempId },
            { isSubscript: true, icoAddress: topicAddress },
            {
              returnOriginal: false
            })
          resolve(result)
        }
      });
      subscription.unsubscribe(function (error, success) {
        if (success)
          console.log('Successfully unsubscribed!');
      });
    }
    catch (error: any) {
      throw error.message ? error.message : error
    }
  })
}

const subscriptIcoBinance = (icoTempId) => {
  return new Promise(async (resolve, reject) => {
    try {
      // const topic = Web3.utils.keccak256("ICOContractCreated")
      const topic = process.env.TOPIC_ADDRESS || ''
      const socketAddress = process.env.BINANCE_SOCKET || ''
      const web3Socket = new Web3(new Web3.providers.WebsocketProvider(socketAddress))
      const subscription = web3Socket.eth.subscribe('logs', {
        address: process.env.ICO_FACTORY_BINANCE_ADDRESS,
        topics: [topic]
      }, async function (error, result: any) {
        if (error) {
          reject(error)
        }
        if (result) {
          const topicAddress = result.topics[1].replace("0x000000000000000000000000", "0x")
          const updateIco = await icoTempModel.findOneAndUpdate(
            { _id: icoTempId },
            { isSubscript: true, icoAddress: topicAddress },
            {
              returnOriginal: false
            })
          resolve(result)
        }
      })

      subscription.unsubscribe(function (error, success) {
        if (success)
          console.log('Successfully unsubscribed!');
      });
    }
    catch (error: any) {
      throw error.message ? error.message : error
    }
  })
}

export {
  createICOContract,
  subscriptIco,
  subscriptIcoBinance
}