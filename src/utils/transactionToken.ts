export const setTransactionToken = async (data?: any) => {
  if (!data) {
    return []
  }
  let resp = []
  for (let index = 0; index < data.length; index++) {
    resp.push({
      project: data[index]._id,
      countTransaction: data[index].countTransaction,
      datetime: new Date(data[index].datetime).getTime()
    })
  }
  return resp
}