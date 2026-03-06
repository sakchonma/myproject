export const setFilesListUpdateAdminResponse = async (data?: any) => {
  if (!data) {
    return []
  }
  let fileList = []
  for (let index = 0; index < data.length; index++) {
    fileList.push({
      linkUrl: process.env.AWS_URL + data[index].Key,
      LastModified: data[index].LastModified,
      Size: data[index].Size,
    })
  }
  return fileList
}

export const setFilesListUpdateAdminResponsePagination = async (data?: any) => {
  if (!data) {
    return []
  }
  let fileList = []
  for (let index = 0; index < data.length; index++) {
    fileList.push({
      linkUrl: data[index].location,
      LastModified: data[index].updatedAt,
      _id: data[index]._id
    })
  }
  return fileList
}
