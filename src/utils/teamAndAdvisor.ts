import {
  SOCIALTYPE,
} from "../consts/teamAndAdvisor"
import {
  IContacts
} from "../types/teamAndAdvisor"

export const checkTypeSocial = async (data?: Array<IContacts>) => {
  if (!data) {
    return true
  }
  for (let index = 0; index < data.length; index++) {
    let typeSocial = 0
    if (data[index].socialType) {
      typeSocial = SOCIALTYPE.findIndex((socialType: any) => {
        return socialType.toString() === data[index].socialType.toString()
      })
      if (typeSocial < 0) {
        return false
      }
    }
  }
  return true
}