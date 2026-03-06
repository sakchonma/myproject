import {
  SORTCOMMENT,
} from "../../consts/blog"

export const checkSortListComment = async (sortList: String) => {
  if (!sortList) {
    return true
  }
  let indexsortList = 0
  if (sortList) {
    indexsortList = SORTCOMMENT.findIndex((sortFind: any) => {
      return sortFind.toString() === sortList.toString()
    })
    if (indexsortList < 0) {
      return false
    }
  }
  return true
}

export const commentBlogListResp = (data, userId = null) => {
  if (!data) {
    return []
  }
  let comments = []
  for (let i = 0; i < data.length; i++) {
    let isLike = false
    let isDislike = false
    let isReport = false
    if(userId){
      const foundLike = data[i].like.find(user => user.toString() === userId.toString())
      if(foundLike) {
        isLike = true
      }
      const foundDislike = data[i].dislike.find(user => user.toString() === userId.toString())
      if(foundDislike) {
        isDislike = true
      }
      const foundReport = data[i].report.find(user => user.toString() === userId.toString())
      if(foundReport) {
        isReport = true
      }
    }
    const result = {
      _id: data[i]._id,
      comment: data[i].comment,
      likeCount: data[i].likeCount,
      dislikeCount: data[i].dislikeCount,
      reportCount: data[i].reportCount,
      active: data[i].active,
      isLike,
      isDislike,
      isReport,
      profile: {
        _id: data[i].profile._id,
        role: data[i].profile.role,
        name: data[i].profile.name,
        image: data[i].profile.image,
        address: data[i].profile.address
      },
      createdAt: (new Date(data[i].createdAt)).getTime()
    }
    comments.push(result)
  }

  return comments
}