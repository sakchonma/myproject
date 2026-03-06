import { PACKAGE } from "../consts/package"

export const checkPackage = async (packageType: String) => {
  if (!packageType) {
    return true
  }
  let indexPackage = 0
  if (packageType) {
    indexPackage = PACKAGE.findIndex((type: any) => {
      return type.toString() === packageType.toString()
    })
    if (indexPackage < 0) {
      return false
    }
  }
  return true
}
export const setPackageList = async (data) => {
  if (!data) {
    return []
  }
  let dataPackage = []
  for (let index = 0; index < data.length; index++) {
    dataPackage.push({
      _id: data[index]._id,
      type: data[index].type,
      title: data[index].title,
      price: data[index].price,
      isFree: data[index].isFree,
      description: data[index].description,
      limitBanner: data[index].limitBanner,
      active: data[index].active,
      limitMarketingPromote: data[index].limitMarketingPromote,
      isDownload: data[index].isDownload,
      isViewChart: data[index].isViewChart,
      isOpenApi: data[index].isOpenApi,
      isUsed: data[index].isUsed,
      createdAt: (new Date(data[index].createdAt)).getTime(),
      updatedAt: (new Date(data[index].updatedAt)).getTime()
    })
  }
  return dataPackage
}
export const setPackage = async (data) => {
  if (!data || data.length == 0) {
    return []
  }
  let dataPackage = []
  for (let index = 0; index < data.length; index++) {
    dataPackage.push({
      _id: data[index]._id,
      description: data[index].description,
      createdAt: (new Date(data[index].createdAt)).getTime(),
      updatedAt: (new Date(data[index].updatedAt)).getTime(),
      title: data[index].title,
      type: data[index].type,
      price: data[index].price,
      isFree: data[index].isFree,
      limitMarketingPromote: data[index].limitMarketingPromote,
      isDownload: data[index].isDownload,
      isViewChart: data[index].isViewChart,
      isOpenApi: data[index].isOpenApi,
    })
  }
  return dataPackage
}