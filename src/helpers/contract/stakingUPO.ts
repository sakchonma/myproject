import { getTransactions } from "../../middlewares/sendTransaction"
import { web3 } from "../web3"
import abiStakingService from "../../abi/Staking.json"
import abiFlexibleStakingService from "../../abi/FlexibleStaking.json"
import { AbiItem } from "web3-utils"
import Web3 from 'web3'

const getUserInfo = (
  abiName: string,
  _stakingAddress: string,
  userAddress: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      let _getUserInfo = null
      if (abiName == "Staking") {
        _getUserInfo = new web3.eth.Contract(
          abiStakingService.abi as AbiItem[],
          _stakingAddress
        )
          .methods
          .userInfo(userAddress)
      } else if (abiName == "FlexibleStaking") {
        _getUserInfo = new web3.eth.Contract(
          abiFlexibleStakingService.abi as AbiItem[],
          _stakingAddress
        )
          .methods
          .userInfo(userAddress)
      }
      const res: any = await getTransactions(_getUserInfo, _stakingAddress)
      const stakedDetail = {
        stakeAmount: Web3.utils.fromWei(res.stakeAmount),
        claimedAmount: Web3.utils.fromWei(res.claimedAmount)
      }
      resolve(stakedDetail)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  getUserInfo
}

