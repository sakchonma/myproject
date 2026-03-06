import { getTransactions } from "../../middlewares/sendTransaction"
import { contractsVaultV2 } from "../web3"

const getBalance = (
  userAddress: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getBalance = contractsVaultV2
        .methods
        .getBalance(userAddress)
      const res = getTransactions(_getBalance, process.env.VAULT_ADDRESS_V2)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

export {
  getBalance
}