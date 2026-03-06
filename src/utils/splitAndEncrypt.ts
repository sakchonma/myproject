import Web3 from "web3"
import CryptoJS from "crypto-js"
import {
  loggerErrorService,
} from '../middlewares/log'

const web3 = new Web3(new Web3.providers.HttpProvider(process.env.RPC_URL || ""))

const genAccount = async () => {
  try {
    const account1 = web3.eth.accounts.create()
    return account1;
  } catch (error: any) {
    throw error
  }
}

const genSeparateHash = async (key1, key2, password) => {
  try {
    const hash1 = CryptoJS.AES.encrypt(key1, password, {
      format: JsonFormatter,
    })
    const hash2 = CryptoJS.AES.encrypt(key2, password, {
      format: JsonFormatter,
    })
    return { hash1, hash2 };
  } catch (error: any) {
    throw error
  }
}

const separateHexKey = async (hexKey) => {
  try {
    const nonHexKey = hexKey.substring(2, 66)
    const key11 = nonHexKey.substring(0, 32)
    const key12 = nonHexKey.substring(32, 64)
    return { key11, key12 };
  } catch (err: any) {
    throw err
  }
}

const decryptHash = async (encrypted11, password) => {
  try {
    const decrypted11 = CryptoJS.AES.decrypt(encrypted11, password, {
      format: JsonFormatter,
    })

    const decrypted11Str = decrypted11.toString(CryptoJS.enc.Utf8)
    return decrypted11Str;
  } catch (err) {
    loggerErrorService("decryptHash error" + err, "CONTRACT")
    throw err
  }
}

var JsonFormatter = {
  stringify: function (cipherParams) {
    // create json object with ciphertext
    var jsonObj: any = {
      ct: cipherParams.ciphertext.toString(CryptoJS.enc.Base64),
    };

    // optionally add iv or salt
    if (cipherParams.iv) {
      jsonObj.iv = cipherParams.iv.toString()
    }

    if (cipherParams.salt) {
      jsonObj.s = cipherParams.salt.toString()
    }

    // stringify json object
    return JSON.stringify(jsonObj)
  },
  parse: function (jsonStr) {
    // parse json string
    var jsonObj = JSON.parse(jsonStr)

    // extract ciphertext from json object, and create cipher params object
    var cipherParams = CryptoJS.lib.CipherParams.create({
      ciphertext: CryptoJS.enc.Base64.parse(jsonObj.ct),
    })

    // optionally extract iv or salt

    if (jsonObj.iv) {
      cipherParams.iv = CryptoJS.enc.Hex.parse(jsonObj.iv)
    }

    if (jsonObj.s) {
      cipherParams.salt = CryptoJS.enc.Hex.parse(jsonObj.s)
    }

    return cipherParams;
  },
}

export {
  genAccount,
  genSeparateHash,
  separateHexKey,
  decryptHash
}
