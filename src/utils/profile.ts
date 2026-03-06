export const listProfileAdminRes = async (data?: any) => {
  if (!data) {
    return []
  }
  let listProfile = []
  for (let index = 0; index < data.length; index++) {
    listProfile.push({
      _id: data[index]._id,
      role: data[index].role,
      level: data[index].level,
      isVerify: data[index].isVerify,
      isVerifyJudges: data[index].isVerifyJudges,
      status: data[index].status,
      active: data[index].active,
      createdAt: (new Date(data[index].createdAt)).getTime(),
      updatedAt: (new Date(data[index].updatedAt)).getTime(),
      address: data[index].address,
      name: data[index].name,
      image: data[index].image,
      email: data[index].email
    })
  }
  return listProfile
}