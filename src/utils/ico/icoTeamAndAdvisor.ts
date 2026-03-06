import {
  SOCIALTYPE,
} from "../../consts/teamAndAdvisor"
import {
  IContacts
} from "../../types/teamAndAdvisor"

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

export const setIcoTeamAndAdvisor = async (data?: any) => {
  if (!data) {
    return []
  }
  let icoTeamAndAdvisor = []
  for (let index = 0; index < data.length; index++) {
    icoTeamAndAdvisor.push({
      _id: data[index]._id,
      icoTemp: data[index].icoTemp,
      name: data[index].name,
      profileImg: data[index].profileImg,
      icoTeamAndAdvisor: data[index].icoTeamAndAdvisor || null,
      position: data[index].position,
      contacts: data[index].contacts,
      index: data[index].index,
      statusApprove: data[index].statusApprove,
      wantDelete: data[index].wantDelete,
    })
  }
  return icoTeamAndAdvisor
}