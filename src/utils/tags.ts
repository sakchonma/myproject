export const setTagData = async (data?: any) => {
  if (!data) {
    return []
  }
  let tagList = []
  for (let index = 0; index < data.length; index++) {
    tagList.push({
      _id: data[index]._id,
      name: data[index].name,
      active: data[index].active,
      createdAt: data[index].createdAt.getTime(),
      updatedAt: data[index].updatedAt.getTime()
    })
  }
  return tagList
}