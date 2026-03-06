import {
  TOKEN_STANDARD,
} from "../../consts/marketplace"

export const checkTokenStandard = async (token: String) => {
  if (!token) {
    return true
  }
  let indexToken = 0
  if (token) {
    indexToken = TOKEN_STANDARD.findIndex((value: any) => {
      return value.toString() === token.toString()
    })
    if (indexToken < 0) {
      return false
    }
  }
  return true
}