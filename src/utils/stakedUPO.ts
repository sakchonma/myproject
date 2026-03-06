import {
  ABINAME
} from "../consts/stakedUPO"

export const checkAbi = async (abi: String) => {
  if (!abi) {
    return true
  }
  let indexStatus = 0
  if (abi) {
    indexStatus = ABINAME.findIndex((approve: any) => {
      return approve.toString() === abi.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}