import PrivKey from "../models/privKey"
import { web3, web3Binance } from "../helpers/web3"
import rp from "request-promise"
import Web3 from 'web3'
import {
  decryptHash,
  genSeparateHash
} from "../utils/splitAndEncrypt"
import {
  loggerErrorService,
  loggerInfoService,
  loggerWorkerService
} from '../middlewares/log'
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const genHash = async (address, pri_key) => {
  const getHash = await genSeparateHash(address, pri_key, process.env.HASH_KEY)
  const countDoc = await PrivKey.countDocuments({})
  const checkDup = await PrivKey.findOne({
    address: address
  })
  if (checkDup) {
    throw new Error("isDuplicate")
  }
  return await addHash(getHash.hash1, getHash.hash2, countDoc, true)
}

const addHash = async (address, hash2, id, status) => {
  try {
    const day = new Date().getTime()

    const result = await PrivKey.insertMany([
      { address: address, hash: hash2, ID: id, status: status, updatedAt: day },
    ])

    return result
  } catch (error: any) {
    throw error
  }
}

const findId = async () => {
  try {
    const latestId = await PrivKey.find().sort({ _id: -1 })
    return latestId;
  } catch (err) {
    throw err
  }
}

const getAvailablePrivKeyAndSetStatus = async (ABI, gasPrice) => {
  //findOneAndUpdate returns the original document before an update
  const getPrivKey = await PrivKey.aggregate([
    {
      $match: {
        status: true
      }
    }, {
      $sample: {
        size: 1
      },
    }
  ])
  try {
    if (getPrivKey.length) {
      const availableKey = await PrivKey.findOneAndUpdate({
        ID: getPrivKey[0].ID
      }, {
        status: false,
        updatedAt: new Date().getTime(),
      })
      const hash1 = availableKey.hash;

      const address1 = availableKey.address;

      const ID1 = availableKey.ID;

      const _Id1 = availableKey._id;

      const privKey = await decryptHash(hash1, process.env.HASH_KEY)
      const address = await decryptHash(address1, process.env.HASH_KEY)

      const balanceWei = await web3.eth.getBalance(address)
      const _abiEstimateGas = await ABI.estimateGas({
        from: address || "",
      })

      const gas = parseInt((+_abiEstimateGas * +process.env.CONST_GAS).toString())
      const gasBN: any = Web3.utils.toBN(gas.toString())
      const totalGas: any = Web3.utils.toBN(gasPrice.toString()).mul(gasBN)
      const diffRewardBalance = Web3.utils.toBN(balanceWei).cmp(totalGas)

      if (diffRewardBalance == -1) {
        loggerWorkerService("Gas is not enough." + "Woker's ID: " + _Id1, "CONTRACT")
        return await getAvailablePrivKeyAndSetStatus(ABI, gasPrice)
      }
      return { _Id1, ID1, privKey, address, gas };
    } else {
      loggerErrorService("Can't find PrivKey error", "CONTRACT")
      throw ({ status: false, message: "Please try agian later." })
    }

  } catch (err) {
    if (getPrivKey.length) {
      await setPrivStatus(getPrivKey[0].ID, true)
    }
    loggerErrorService("getAvailablePrivKeyAndSetStatus error" + err, "CONTRACT")
    throw err
  }
}

const setPrivStatus = async (id, _status) => {
  try {
    const availableKey = await PrivKey.updateOne(
      { ID: id },
      { status: _status }
    )

    return availableKey;
  } catch (err) {
    loggerErrorService("setPrivStatus error" + err, "CONTRACT")
    throw err
  }
}

const getWorker = async () => {

  const getPrivKey = await PrivKey.aggregate([
    {
      $match: {
        status: true
      }
    }, {
      $sample: {
        size: 1
      },
    }
  ])
  try {
    if (getPrivKey.length) {
      const hash1 = getPrivKey[0].hash;

      const address1 = getPrivKey[0].address;

      const ID1 = getPrivKey[0].ID;

      const _Id1 = getPrivKey[0]._id;

      const privKey = await decryptHash(hash1, process.env.HASH_KEY)
      const address = await decryptHash(address1, process.env.HASH_KEY)

      return { _Id1, ID1, privKey, address };
    } else {
      loggerErrorService("Can't find PrivKey error", "CONTRACT")
      throw ({ status: false, message: "Please try agian later." })
    }

  } catch (err) {
    loggerErrorService("getAvailablePrivKeyAndSetStatus error" + err, "CONTRACT")
    throw err
  }
}
export {
  addHash,
  findId,
  getAvailablePrivKeyAndSetStatus,
  setPrivStatus,
  genHash,
  getWorker
}
