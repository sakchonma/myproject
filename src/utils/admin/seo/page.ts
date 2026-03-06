import { PAGE_TYPE } from "../../../consts/page"

export const checkPageType = (data: string) => {
  if (!data) {
    return true
  }
  let indexType = 0
  if (data) {
    indexType = PAGE_TYPE.findIndex((type: any) => {
      return type.toString() === data.toString()
    })
    if (indexType < 0) {
      return false
    }
  }
  return true
}

export const setPage = async (data?: any) => {
  let pages = []
  for (let index = 0; index < data.length; index++) {
    pages.push({
      _id: data[index]._id,
      name: data[index].name,
      url: data[index].url,
      isAvailable: data[index].seoMetaTag ? false : true,
    })
  }
  return pages
}