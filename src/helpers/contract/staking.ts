import { getTransactions } from "../../middlewares/sendTransaction"
import { web3 } from "../web3"
import abiStakingService from "../../abi/Staking.json"
import { AbiItem } from "web3-utils"
import Web3 from 'web3'

const poolStakeTotal = (
  _stakingAddress: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _poolStakeTotal = new web3.eth.Contract(
        abiStakingService.abi as AbiItem[],
        _stakingAddress
      )
        .methods
        .poolStakeTotal()
      const res: any = await getTransactions(_poolStakeTotal, _stakingAddress)
      const fromWei = Web3.utils.fromWei(res)
      resolve(+fromWei)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  poolStakeTotal
}

