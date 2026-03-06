import {
  TOKEN_STANDARD,
  QUANTITY,
  WAITING_SORT,
  SORT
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

export const checkQuantity = async (token: String) => {
  if (!token) {
    return true
  }
  let indexToken = 0
  if (token) {
    indexToken = QUANTITY.findIndex((value: any) => {
      return value.toString() === token.toString()
    })
    if (indexToken < 0) {
      return false
    }
  }
  return true
}

export const checkSortCreateAt = async (input: String) => {
  if (!input) {
    return true
  }
  let indexInput = 0
  if (input) {
    indexInput = WAITING_SORT.findIndex((value: any) => {
      return value.toString() === input.toString()
    })
    if (indexInput < 0) {
      return false
    }
  }
  return true
}