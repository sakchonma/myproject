import {
  STATUSAPPROVE,
  SORTLISTTYPE,
  STATUSTBLOGS,
} from "../../consts/blog"

export const checkApprove = async (status: String) => {
  if (!status) {
    return true
  }
  let indexStatus = 0
  if (status) {
    indexStatus = STATUSAPPROVE.findIndex((approve: any) => {
      return approve.toString() === status.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}

export const checkSortList = async (sortList: String) => {
  if (!sortList) {
    return true
  }
  let indexsortList = 0
  if (sortList) {
    indexsortList = SORTLISTTYPE.findIndex((sortFind: any) => {
      return sortFind.toString() === sortList.toString()
    })
    if (indexsortList < 0) {
      return false
    }
  }
  return true
}

export const checkStatusApproveArray = async (data?: Array<String>) => {
  if (!data) {
    return true
  }
  for (let index = 0; index < data.length; index++) {
    let statusApprove = 0
    if (data[index]) {
      statusApprove = STATUSAPPROVE.findIndex((status: any) => {
        return status.toString() === data[index].toString()
      })
      if (statusApprove < 0) {
        return false
      }
    }
  }
  return true
}

export const checkStatusBlog = async (status: String) => {
  if (!status) {
    return true
  }
  let indexStatus = 0
  if (status) {
    indexStatus = STATUSTBLOGS.findIndex((statusBlog: any) => {
      return statusBlog.toString() === status.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}