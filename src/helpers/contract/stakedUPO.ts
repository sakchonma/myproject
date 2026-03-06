import { getTransactions } from "../../middlewares/sendTransaction"
import { web3 } from "../web3"
import abiStakingService from "../../abi/Staking.json"
import abiFlexibleStakingService from "../../abi/FlexibleStaking.json"
import { AbiItem } from "web3-utils"
import Web3 from 'web3'
import { ABINAME } from "../../consts/stakedUPO"

const poolStakeTotal = (
  _stakingAddress: string,
  _abi: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      let _poolStakeTotal
      if (_abi == ABINAME[0]) {
        _poolStakeTotal = new web3.eth.Contract(
          abiStakingService.abi as AbiItem[],
          _stakingAddress
        )
          .methods
          .poolStakeTotal()
      } else if (_abi == ABINAME[1]) {
        _poolStakeTotal = new web3.eth.Contract(
          abiFlexibleStakingService.abi as AbiItem[],
          _stakingAddress
        )
          .methods
          .poolStakeTotal()
      }
      const res: any = await getTransactions(_poolStakeTotal, _stakingAddress)
      const fromWei = Web3.utils.fromWei(res)
      resolve(+fromWei)
    } catch (err) {
      resolve(err)
    }
  })
}

const percentageFlexible = (
  _stakingAddress: string,
  _abi: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _percentage = new web3.eth.Contract(
        abiFlexibleStakingService.abi as AbiItem[],
        _stakingAddress
      )
        .methods
        .getCurrentAPR()
      const res: any = await getTransactions(_percentage, _stakingAddress)
      resolve(+res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  poolStakeTotal,
  percentageFlexible
}

