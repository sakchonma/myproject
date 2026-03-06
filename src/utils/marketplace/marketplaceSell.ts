import {
  QUANTITY,
  TYPE_SELL,
  SORT
} from "../../consts/marketplace"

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

export const validateDateTime = async (ending: number) => {
  const toDay = new Date().getTime()
  if ((ending < toDay)) {
    throw `The end date must be greater than today and greater than the start date.`
  }
}

export const checkTypeSell = async (type: String) => {
  if (!type) {
    return true
  }
  let indexType = 0
  if (type) {
    indexType = TYPE_SELL.findIndex((value: any) => {
      return value.toString() === type.toString()
    })
    if (indexType < 0) {
      return false
    }
  }
  return true
}

export const checkSorting = async (input: String) => {
  if (!input) {
    return true
  }
  let indexInput = 0
  if (input) {
    indexInput = SORT.findIndex((value: any) => {
      return value.toString() === input.toString()
    })
    if (indexInput < 0) {
      return false
    }
  }
  return true
}