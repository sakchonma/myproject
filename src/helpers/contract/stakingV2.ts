import { getTransactions, sendTransaction } from "../../middlewares/sendTransaction"
import { web3 } from "../web3"
import abiStakingV2Service from "../../abi/StakingV2.json"
import { AbiItem } from "web3-utils"
import Web3 from 'web3'

const increaseTime = (
  stakingAddress: string,
  time: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _increaseTime = new web3.eth.Contract(
        abiStakingV2Service.abi as AbiItem[],
        stakingAddress
      )
        .methods
        .increaseTime(time)
      const res: any = await sendTransaction(_increaseTime, stakingAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  increaseTime
}

