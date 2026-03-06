import { sendTransaction } from "../../middlewares/sendTransaction"
import { contractStakingPaymentService } from "../web3"
import Web3 from "web3";

const approveStaking = (
  chainId: string,
  tokenAddress: string,
  startDate: number,
  endDate: number,
  userStakeLimit: number,
  poolStakeLimit: number,
  percentage: number,
  stakingOwner: string,
  fees: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const fee = Web3.utils.toWei(fees.toString(), 'ether')
      const poolStakeLimits = Web3.utils.toWei(poolStakeLimit.toString(), 'ether')
      const userStakeLimits = Web3.utils.toWei(userStakeLimit.toString(), 'ether')
      const _approveStaking = contractStakingPaymentService
        .methods
        .approveStaking(chainId, tokenAddress, startDate, endDate, userStakeLimits, poolStakeLimits, percentage, stakingOwner, fee)
      const res: any = await sendTransaction(_approveStaking, process.env.STAKING_PAYMENT_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  approveStaking
}