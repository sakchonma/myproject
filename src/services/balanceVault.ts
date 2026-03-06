import {
  getBalance
} from "../helpers/contract/balanceVault"

const getBalanceVault = async (address: string) => {
  try {
    if (process.env.VAULT_ADDRESS != "") {
      const addressResult = await getBalance(address.toString())
      return {
        data: addressResult
      }
    }
    return {
      data: 0
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  getBalanceVault
}