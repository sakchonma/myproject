import CommentModel from "../models/comment"
import ProjectModel from "../models/project"
import VotingContestModel from "../models/votingContest"
import {
  IProjectCommentUtilsFunc,
  IFuncCheckCommentByIdProfile,
  ICheckIdVoteAndProjectId,
  IFuncCheckUserLike,
  IFuncCheckUserDislike,
  ICountLike,
  ICountDislike,
  IFuncCheckUserReport,
  IProjectCommentBan
} from "../types/comment"

export const funcCheckProjectById = async (data: IProjectCommentUtilsFunc) => {
  const { projectId: _id } = data
  try {
    const resProject = await ProjectModel
      .findOne({ _id })
    if (!resProject) throw `Can't find project`
    return resProject
  } catch (error: any) {
    throw error
  }
}

export const funcCheckCommentById = async (data: IProjectCommentBan) => {
  const { commentId: _id } = data
  try {
    const resProject = await CommentModel
      .findOne({ _id })
    if (!resProject) throw `Can't find Comment`
    return resProject
  } catch (error: any) {
    throw error
  }
}

export const funcCheckCommentByIdProfile = async (data: IFuncCheckCommentByIdProfile) => {
  const {
    profileId,
    projectId,
    votingcontestsId
  } = data
  try {
    const resComment = await CommentModel
      .findOne({
        project: projectId,
        profile: profileId,
        votingContest: votingcontestsId
      })
    if (resComment)
      throw `You can leave only one comment on this project.`
    return true
  } catch (error: any) {
    throw error
  }
}

export const funcFindCommentLikeAndReport = async (data: IProjectCommentUtilsFunc) => {
  const { commentId, projectId } = data
  try {
    const resCommentLike = await CommentModel
      .findOne({ _id: commentId, project: projectId })
    if (!resCommentLike) throw `Can't find Comment like`
    if (!resCommentLike.active) throw `Can't do`
    return {
      likeCount: resCommentLike.likeCount,
      reportCount: resCommentLike.reportCount,
      like: resCommentLike.like,
      report: resCommentLike.report
    }
  } catch (error: any) {
    throw error
  }
}

export const funcFindCommentDislikeAndReport = async (data: IProjectCommentUtilsFunc) => {
  const { commentId, projectId } = data
  try {
    const resCommentDislike = await CommentModel
      .findOne({ _id: commentId, project: projectId })
    if (!resCommentDislike) throw `Can't find Comment Dislike`
    if (!resCommentDislike.active) throw `Can't do`
    return {
      dislikeCount: resCommentDislike.dislikeCount,
      reportCount: resCommentDislike.reportCount,
      dislike: resCommentDislike.dislike,
      report: resCommentDislike.report
    }
  } catch (error: any) {
    throw error
  }
}

export const funcCheckIdVoteAndProjectId = async (data: ICheckIdVoteAndProjectId) => {
  const {
    projectId,
    votingcontestsId
  } = data
  try {
    const findVotingId = await VotingContestModel
      .findOne({
        _id: votingcontestsId,
        project: projectId
      })
    if (!findVotingId) {
      throw `Can't find Voting contest`
    } else {
      return findVotingId
    }
  } catch (error: any) {
    throw error
  }
}

export const calSkip = (page, size) => {
  if (!page) {
    return 10
  } else {
    return (page - 1) * size;
  }
}

export const calPage = (count, size) => {
  return Math.ceil(count / size)
}

export const funcCheckUserLike = async (data: IFuncCheckUserLike) => {
  const { commentId, profileId } = data
  const checkUserLike = await CommentModel
    .findOne({
      _id: commentId,
      like: profileId
    })
  return checkUserLike
}

export const funcCheckUserDislike = async (data: IFuncCheckUserDislike) => {
  const { commentId, profileId } = data
  const checkUserDislike = await CommentModel
    .findOne({
      _id: commentId,
      dislike: profileId
    })
  return checkUserDislike
}

export const funcCheckUserReport = async (data: IFuncCheckUserReport) => {
  const { commentId, profileId } = data
  const checkUserReport = await CommentModel
    .findOne({
      _id: commentId,
      report: profileId
    })
  return checkUserReport
}

export const funCountLikeAndReport = (data: ICountLike, likeCount) => {
  let { userLikeReport } = data
  if (userLikeReport) {
    likeCount -= 1
  } else {
    likeCount += 1
  }
  return likeCount
}
export const funcCountDislikeAndReport = (data: ICountDislike, dislikeCount) => {
  let { userLikeReport } = data
  if (userLikeReport) {
    dislikeCount -= 1
  } else {
    dislikeCount += 1
  }
  return dislikeCount
}

export const returnData = (dataComment) => {
  return {
    _id: dataComment._id,
    likeCount: dataComment.likeCount,
    dislikeCount: dataComment.dislikeCount,
    reportCount: dataComment.reportCount,
    active: dataComment.active,
    createdAt: (new Date(dataComment.createdAt)).getTime(),
    updatedAt: (new Date(dataComment.updatedAt)).getTime(),
    votingContest: dataComment.votingContest,
    project: dataComment.project,
    profile: dataComment.profile,
    comment: dataComment.comment,
  }
}

export const setCommentResponse = (data) => {
  if (!data) {
    return []
  }
  let comments = []
  for (let i = 0; i < data.length; i++) {
    const result = {
      _id: data[i]._id,
      numberComment: data[i].numberComment,
      likeCount: data[i].likeCount,
      reportCount: data[i].reportCount,
      active: data[i].active,
      createdAt: (new Date(data[i].createdAt)).getTime(),
      updatedAt: (new Date(data[i].updatedAt)).getTime(),
      votingContest: data[i].votingContest,
      project: data[i].project,
      profile: {
          _id: data[i].profile._id,
          role: data[i].profile.role,
          level: data[i].profile.level,
          isVerify: data[i].profile.isVerify,
          isVerifyJudges: data[i].profile.isVerifyJudges,
          status: data[i].profile.status,
          active: data[i].profile.active,
          createdAt: (new Date(data[i].profile.createdAt)).getTime(),
          updatedAt: (new Date(data[i].profile.updatedAt)).getTime(),
          address: data[i].address,
          name: data[i].profile.name,
          image: data[i].profile.image,
          email: data[i].profile.email,
          ipAddress: data[i].profile.ipAddress,
          profileVerifyCode: data[i].profile.profileVerifyCode
      },
      comment: data[i].comment,
    }
    comments.push(result)
  }

  return comments
}

export const commentListResp = (data, userId = null) => {
  if (!data) {
    return []
  }
  let comments = []
  for (let i = 0; i < data.length; i++) {
    let isLike = false
    let isDislike = false
    let isReport = false
    if(userId){
      const foundLike = data[i].like.find(user => user.toString() == userId.toString())
      if(foundLike) {
        isLike = true
      }
      const foundDislike = data[i].dislike.find(user => user.toString() == userId.toString())
      if(foundDislike) {
        isDislike = true
      }
      const foundReport = data[i].report.find(user => user.toString() == userId.toString())
      if(foundReport) {
        isReport = true
      }
    }
    const result = {
      _id: data[i]._id,
      numberComment: data[i].numberComment,
      likeCount: data[i].likeCount,
      dislikeCount: data[i].dislikeCount,
      reportCount: data[i].reportCount,
      createdAt: (new Date(data[i].createdAt)).getTime(),
      votingContest: data[i].votingContest,
      project: data[i].project,
      profile: {
        _id: data[i].profile._id,
        role: data[i].profile.role,
        name: data[i].profile.name,
        image: data[i].profile.image
      },
      comment: data[i].comment,
      isLike,
      isDislike,
      isReport
    }
    comments.push(result)
  }

  return comments
}