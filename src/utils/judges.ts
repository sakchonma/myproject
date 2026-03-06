import {
  STATUS_JUDGES
} from "../consts/profile"

export const setJudgesProfile = async (data?: any) => {
  if (!data) {
    return []
  }
  let dataJudges = []
  for (let index = 0; index < data.length; index++) {
    dataJudges.push({
      judgesId: data[index]._id,
      profileId: data[index].profile ? data[index].profile._id : null,
      _id: data[index]._id,
      firstName: data[index].firstName,
      lastName: data[index].lastName,
      phone: data[index].phone,
      status: data[index].status,
      email: data[index].email,
      address: data[index].profile ? data[index].profile.address : null,
      role: data[index].profile ? data[index].profile.role : null,
      image: data[index].profile ? data[index].profile.image : null,
      linkIn: data[index].linkIn,
      createdAt: (new Date(data[index].createdAt)).getTime(),
      updatedAt: (new Date(data[index].updatedAt)).getTime()
    })
  }
  return dataJudges
}

export const checkApprove = async (status: String) => {
  if (!status) {
    return true
  }
  let indexStatus = 0
  if (status) {
    indexStatus = STATUS_JUDGES.findIndex((approve: any) => {
      return approve.toString() === status.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}