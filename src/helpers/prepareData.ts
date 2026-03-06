const convertTimeFromObject = async (data) => {
  let dataWithUnixTime = data
  if(data.createdAt){
    dataWithUnixTime.createAt = new Date(data.createAt).getTime()
  }
  if(data.updatedAt){
    dataWithUnixTime.updatedAt = new Date(data.updatedAt).getTime()
  }
  if(data.endAt){
    dataWithUnixTime.endAt = new Date(dataWithUnixTime.endAt).getTime()
  }
  if(data.startAt){
    dataWithUnixTime.startAt = new Date(data.startAt).getTime()
  }
  if(data.activeAt){
    dataWithUnixTime.activeAt = new Date(data.activeAt).getTime()
  }
  return dataWithUnixTime
}

const convertTimeFromArray = async(arrayData) => {
  let list = []
  for(let i=0; i< arrayData.length; i++){
    list.push({
      ...await convertTimeFromObject(arrayData[i])
    })
  }

  return list
}

const convertTime = async (data) => {
  if(!data) {
    return data
  }
  if(Array.isArray(data)) {
    return await convertTimeFromArray(data)
  } else if(typeof data === 'object') {
    return await convertTimeFromObject(data)
  }

  return data
}


export {
  convertTime,
  convertTimeFromObject,
  convertTimeFromArray,
}