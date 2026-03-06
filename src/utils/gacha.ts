import { NFT_TYPE, STATUS, ITEMSET_FILTER_BY } from "../consts/gacha"
export const setGachaList = async (data?: any) => {
  let returnData = []
  for (let i = 0; i < data.length; i++) {
    returnData.push({
      ...data[i],
      createdAt: new Date(data[i].createdAt).getTime(),
      updatedAt: new Date(data[i].updatedAt).getTime()
    })
  }
  return returnData

}

export const setGachaDetail = async (data?: any) => {
  const returnData = {
    ...data,
    createdAt: new Date(data.createdAt).getTime(),
    updatedAt: new Date(data.updatedAt).getTime()
  }
  return returnData

}

export const setGachaPurchase = async (data?: any) => {
  let returnData = []
  for (let i = 0; i < data.length; i++) {
    returnData.push({
      ...data[i],
      createdAt: new Date(data[i].createdAt).getTime(),
      updatedAt: new Date(data[i].updatedAt).getTime()
    })
  }
  return returnData

}

export const hasBlockId = async (status: string, active: boolean, block: number) => {

  let indexStatus = STATUS.findIndex((statusFind: any) => {
    return statusFind === status
  })
  if (indexStatus < 0) {
    throw `Status is wrong`
  }

  if (status == "Public" && !active) {
    throw `Please check your active status`
  }

  if (status == "Draft" && active) {
    throw `Please check your active status`
  }

  if (active && block == undefined) {
    throw `Please specify your blockId `
  }

  if (active && block !== undefined) {
    return true
  }

  return false
}

export const checkNftType = async (status: String) => {
  if (!status) {
    return true
  }
  let indexStatus = 0
  if (status) {
    indexStatus = NFT_TYPE.findIndex((type: any) => {
      return type.toString() === status.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}

export const checkFilterBy = async (status: String) => {
  if (!status) {
    return true
  }
  let indexStatus = 0
  if (status) {
    indexStatus = ITEMSET_FILTER_BY.findIndex((type: any) => {
      return type.toString() === status.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}