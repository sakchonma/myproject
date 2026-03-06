import { STATUS_VERIFY } from "../consts/projectClaim"

export const checkStatusVerify = async (status: String) => {
  if (!status) {
    return true
  }
  let indexStatus = 0
  if (status) {
    indexStatus = STATUS_VERIFY.findIndex((type: any) => {
      return type.toString() === status.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}