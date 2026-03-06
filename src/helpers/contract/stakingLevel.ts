import { MULTIPLIER } from "../../consts/stakingLevel"
import { sendTransaction } from "../../middlewares/sendTransaction"
import { contractsStakingLevel } from "../web3"


const updateRewardPerTokenPerHour = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const _updateRewardPerTokenPerHour = contractsStakingLevel
        .methods
        .updateRewardPerTokenPerHour(
          MULTIPLIER
        )
      const res = await sendTransaction(_updateRewardPerTokenPerHour, process.env.STAKING_LEVEL_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

export {
  updateRewardPerTokenPerHour
}