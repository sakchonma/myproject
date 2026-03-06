import { web3, web3Binance } from "../helpers/web3"
import {
  getAvailablePrivKeyAndSetStatus,
  setPrivStatus,
} from "../services/privkey"
import {
  loggerErrorService,
  loggerInfoServiceNoDiscord
} from '../middlewares/log'
import rp from "request-promise"
import Web3 from 'web3'

export const sendTransaction = (ABI, _to) => {
  return new Promise(async (resolve, reject) => {
    let avaiID: any
    try {
      const currentGasPrice = await getCurrentGasPrice()

      const gasPrice = web3.utils.toWei(
        currentGasPrice.rapidgaspricegwei.toString(),
        "gwei"
      )
      const avaiObject = await getAvailablePrivKeyAndSetStatus(ABI, gasPrice)
      const avaiKey = await avaiObject.privKey
      const avaiAddress = await avaiObject.address
      const gas = avaiObject.gas
      avaiID = avaiObject.ID1
      web3.eth.defaultAccount = avaiAddress || ""
      const _abiEncode = await ABI.encodeABI()

      web3.eth.transactionConfirmationBlocks = 15
      const tx = {
        to: _to,
        gas: gas,
        gasPrice: gasPrice,
        data: _abiEncode,
      }
      const txTran = txTransaction(tx)
      web3.eth.accounts
        .signTransaction(txTran, avaiKey)
        .then((signedTx) => {
          web3.eth
            .sendSignedTransaction(signedTx.rawTransaction)
            .on("receipt", async (receipt) => {
              loggerInfoServiceNoDiscord("sendSignedTransaction - receipt:" + receipt, "CONTRACT")
              await setPrivStatus(avaiID, true)
              resolve(receipt)
            })
            .on("error", async (err) => {
              await setPrivStatus(avaiID, true)
              loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
              resolve(err)
            })
        })
        .catch(async (err) => {
          await setPrivStatus(avaiID, true)
          loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
          loggerErrorService("avaiAddress 84:" + avaiAddress, "CONTRACT")
          resolve(err)
        })

      loggerInfoServiceNoDiscord("status:" + true, "CONTRACT")
    } catch (err) {
      if (avaiID) {
        await setPrivStatus(avaiID, true)
      }
      loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
      resolve(err)
    }
  })
}
export const sendTransactionBinance = (ABI, _to) => {
  return new Promise(async (resolve, reject) => {
    let avaiID: any
    try {
      const currentGasPrice = await getCurrentGasPrice()
      const gasPrice = web3Binance.utils.toWei(
        currentGasPrice.rapidgaspricegwei.toString(),
        "gwei"
      )
      const avaiObject = await getAvailablePrivKeyAndSetStatus(ABI, gasPrice)
      const avaiKey = await avaiObject.privKey
      const avaiAddress = await avaiObject.address
      avaiID = avaiObject.ID1
      web3Binance.eth.defaultAccount = avaiAddress || ""

      const _abiEncode = await ABI.encodeABI()
      const _abiEstimateGas = await ABI.estimateGas({
        from: avaiAddress || "",
      })

      web3Binance.eth.transactionConfirmationBlocks = 15

      const tx = {
        to: _to,
        gas: parseInt((+_abiEstimateGas * +process.env.CONST_GAS).toString()),
        gasPrice: gasPrice,
        data: _abiEncode,
      }
      const txTran = txTransaction(tx)
      web3Binance.eth.accounts
        .signTransaction(txTran, avaiKey)
        .then((signedTx) => {
          web3Binance.eth
            .sendSignedTransaction(signedTx.rawTransaction)
            .on("receipt", async (receipt) => {
              loggerInfoServiceNoDiscord("sendSignedTransaction - receipt:" + receipt, "CONTRACT")
              await setPrivStatus(avaiID, true)
              resolve(receipt)
            })
            .on("error", async (err) => {
              await setPrivStatus(avaiID, true)
              loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
              resolve(err)
            })
        })
        .catch(async (err) => {
          await setPrivStatus(avaiID, true)
          loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
          loggerErrorService("avaiAddress 84:" + avaiAddress, "CONTRACT")
          resolve(err)
        })

      loggerInfoServiceNoDiscord("status:" + true, "CONTRACT")
    } catch (err) {
      await setPrivStatus(avaiID, true)
      loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
      resolve(err)
    }
  })
}

export const getTransactions = (ABI, _to) => {
  return new Promise(async (resolve, reject) => {
    try {
      const web3 = new Web3(new Web3.providers.HttpProvider(process.env.RPC_URL_GET || ""))
      web3.eth.defaultAccount = _to || ""
      ABI.call({ from: _to })
        .then((res: any) => {
          loggerInfoServiceNoDiscord("getTransactions - receipt:" + JSON.stringify(res), "CONTRACT")
          resolve(res)
        })
        .catch((err) => {
          loggerErrorService("getTransactions - error:" + err, "CONTRACT")
          resolve(false)
        })
    } catch (error) {
      resolve(false)
    }
  })
}

export const getCurrentGasPrice = async () => {
  const res = await rp({
    method: "GET",
    uri: process.env.GAS_PRICE_URL,
    json: true,
    gzip: true,
  })
  return res.result
}

const txTransaction = (tx) => {
  const {
    to,
    gas,
    gasPrice,
    data,
  } = tx

  return {
    to,
    gas,
    gasPrice,
    data,
  }
}

export const sendTransactionByManual = (ABI, _to, from, privateKey) => {
  return new Promise(async (resolve, reject) => {
    let avaiID: any
    try {
      const currentGasPrice = await getCurrentGasPrice()
      const gasPrice = web3.utils.toWei(
        currentGasPrice.rapidgaspricegwei.toString(),
        "gwei"
      )
      const avaiObject = await getAvailablePrivKeyAndSetStatus(ABI, gasPrice)
      // const avaiKey = await avaiObject.privKey
      const avaiAddress = await avaiObject.address
      avaiID = avaiObject.ID1
      web3.eth.defaultAccount = avaiAddress || ""

      const _abiEncode = await ABI.encodeABI()
      const _abiEstimateGas = await ABI.estimateGas({
        from: from || "",
      })

      web3.eth.transactionConfirmationBlocks = 15

      const tx = {
        to: _to,
        gas: parseInt((+_abiEstimateGas * +process.env.CONST_GAS).toString()),
        gasPrice: gasPrice,
        data: _abiEncode,
      }
      const txTran = txTransaction(tx)
      web3.eth.accounts
        .signTransaction(txTran, privateKey)
        .then((signedTx) => {
          web3.eth
            .sendSignedTransaction(signedTx.rawTransaction)
            .on("receipt", async (receipt) => {
              loggerInfoServiceNoDiscord("sendSignedTransaction - receipt:" + receipt, "CONTRACT")
              await setPrivStatus(avaiID, true)
              resolve(receipt)
            })
            .on("error", async (err) => {
              await setPrivStatus(avaiID, true)
              loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
              resolve(err)
            })
        })
        .catch(async (err) => {
          await setPrivStatus(avaiID, true)
          loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
          loggerErrorService("avaiAddress 84:" + avaiAddress, "CONTRACT")
          resolve(err)
        })

      loggerInfoServiceNoDiscord("status:" + true, "CONTRACT")
    } catch (err) {
      await setPrivStatus(avaiID, true)
      loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
      resolve(err)
    }
  })
}

export const getTransactionsMultiChain = (ABI, _to, rpcUrlGet) => {
  return new Promise(async (resolve, reject) => {
    try {
      const web3 = new Web3(new Web3.providers.HttpProvider(rpcUrlGet || ""))
      web3.eth.defaultAccount = _to || ""
      ABI.call({ from: _to })
        .then((res: any) => {
          loggerInfoServiceNoDiscord("getTransactions - receipt:" + JSON.stringify(res), "CONTRACT")
          resolve(res)
        })
        .catch((err) => {
          loggerErrorService("getTransactions - error:" + err, "CONTRACT")
          resolve(false)
        })
    } catch (error) {
      resolve(false)
    }
  })
}

export const sendTransactionMultiChain = (ABI, _to, multiChainWeb3) => {
  return new Promise(async (resolve, reject) => {
    let avaiID: any
    try {
      const currentGasPrice = await getCurrentGasPrice()

      const gasPrice = multiChainWeb3.utils.toWei(
        currentGasPrice.rapidgaspricegwei.toString(),
        "gwei"
      )
      const avaiObject = await getAvailablePrivKeyAndSetStatus(ABI, gasPrice)
      const avaiKey = await avaiObject.privKey
      const avaiAddress = await avaiObject.address
      const gas = avaiObject.gas
      avaiID = avaiObject.ID1
      multiChainWeb3.eth.defaultAccount = avaiAddress || ""
      const _abiEncode = await ABI.encodeABI()

      multiChainWeb3.eth.transactionConfirmationBlocks = 15
      const tx = {
        to: _to,
        gas: gas,
        gasPrice: gasPrice,
        data: _abiEncode,
      }
      const txTran = txTransaction(tx)
      multiChainWeb3.eth.accounts
        .signTransaction(txTran, avaiKey)
        .then((signedTx) => {
          multiChainWeb3.eth
            .sendSignedTransaction(signedTx.rawTransaction)
            .on("receipt", async (receipt) => {
              loggerInfoServiceNoDiscord("sendSignedTransaction - receipt:" + receipt, "CONTRACT")
              await setPrivStatus(avaiID, true)
              resolve(receipt)
            })
            .on("error", async (err) => {
              await setPrivStatus(avaiID, true)
              loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
              resolve(err)
            })
        })
        .catch(async (err) => {
          await setPrivStatus(avaiID, true)
          loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
          loggerErrorService("avaiAddress 84:" + avaiAddress, "CONTRACT")
          resolve(err)
        })

      loggerInfoServiceNoDiscord("status:" + true, "CONTRACT")
    } catch (err) {
      if (avaiID) {
        await setPrivStatus(avaiID, true)
      }
      loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
      resolve(err)
    }
  })
}

export const sendTransactionWithoutConfirm = (ABI, _to) => {
  return new Promise(async (resolve, reject) => {
    let avaiID: any
    try {
      const currentGasPrice = await getCurrentGasPrice()

      const gasPrice = web3.utils.toWei(
        currentGasPrice.rapidgaspricegwei.toString(),
        "gwei"
      )
      const avaiObject = await getAvailablePrivKeyAndSetStatus(ABI, gasPrice)
      const avaiKey = await avaiObject.privKey
      const avaiAddress = await avaiObject.address
      const gas = avaiObject.gas
      avaiID = avaiObject.ID1
      web3.eth.defaultAccount = avaiAddress || ""
      const _abiEncode = await ABI.encodeABI()

      web3.eth.transactionConfirmationBlocks = 15
      const tx = {
        to: _to,
        gas: gas,
        gasPrice: gasPrice,
        data: _abiEncode,
      }
      const txTran = txTransaction(tx)
      web3.eth.accounts
        .signTransaction(txTran, avaiKey)
        .then((signedTx) => {
          web3.eth
            .sendSignedTransaction(signedTx.rawTransaction)
            .once('transactionHash', async (hash) => {
              await setPrivStatus(avaiID, true)
              resolve({
                status: true,
                transactionHash: hash
              })
            })
            .on("error", async (err) => {
              await setPrivStatus(avaiID, true)
              loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
              resolve(err)
            })
        })
        .catch(async (err) => {
          await setPrivStatus(avaiID, true)
          loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
          loggerErrorService("avaiAddress 84:" + avaiAddress, "CONTRACT")
          resolve(err)
        })

      loggerInfoServiceNoDiscord("status:" + true, "CONTRACT")
    } catch (err) {
      if (avaiID) {
        await setPrivStatus(avaiID, true)
      }
      loggerErrorService("sendSignedTransaction - error:" + err, "CONTRACT")
      resolve(err)
    }
  })
}


