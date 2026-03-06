import { contractsLending } from "../web3"
import { sendTransaction } from "../../middlewares/sendTransaction"

const setTokenInfo = (
  tokenAddress: string,
  fee: number,
  isTokenSupported: boolean
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _setTokenInfo = contractsLending
        .methods
        .setTokenInfo(tokenAddress, fee, isTokenSupported)
      const res = await sendTransaction(_setTokenInfo, process.env.LENDING_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

export {
  setTokenInfo
}