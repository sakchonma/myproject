import {
  TOKEN_STANDARD,
} from "../consts/lending"

export const checkTokenStandard = async (token: string) => {
  if (!token) {
    return false
  }

  const indexToken = TOKEN_STANDARD.findIndex((value: any) => {
    return value.toString() === token.toString()
  })
  if (indexToken < 0) {
    return false
  }

  return true
}


export const checkCorrectAmount = async (token: string, amount: number) => {
  if (token === TOKEN_STANDARD[1]) {
    if (amount != 1) {
      return {
        valid: false,
        message: `Amount must be equal to one.`
      }
    }
  } else if (token === TOKEN_STANDARD[0]) {
    if (amount <= 0) {
      return {
        valid: false,
        message: `Amount must be greater than zero.`
      }
    }
  }
  return {
    valid: true,
    message: null
  }
}