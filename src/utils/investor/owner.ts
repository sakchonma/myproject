import {
  STATUS_PROVIDER
} from '../../consts/investor'

export const checkStatusProvider = async (status: String) => {
  if (!status) {
    return true
  }
  let indexStatus = 0
  if (status) {
    indexStatus = STATUS_PROVIDER.findIndex((approve: any) => {
      return approve.toString() === status.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}