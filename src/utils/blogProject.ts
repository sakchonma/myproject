export const setBlogProjectList = async (data) => {
  if (!data) {
    return []
  }
  let dataBlogProject = []
  for (let index = 0; index < data.length; index++) {
    dataBlogProject.push({
      _id: data[index]._id,
      title: data[index].title,
      tags: data[index].tags,
      createdAt: (new Date(data[index].createdAt)).getTime(),
      updatedAt: (new Date(data[index].updatedAt)).getTime()
    })
  }
  return dataBlogProject
}