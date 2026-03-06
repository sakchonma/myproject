import { getTransactions } from "../../middlewares/sendTransaction"
import { contractsVault } from "../web3"

const getBalance = (
  contestId: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getBalance = contractsVault
        .methods
        .getBalance(contestId)
      const res = getTransactions(_getBalance, process.env.VAULT_ADDRESS)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

export {
  getBalance
}