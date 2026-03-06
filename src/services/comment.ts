import CommentModel from "../models/comment"
import {
  SORTLISTTYPECOMMENT
} from "../consts/project"
import {
  IProjectCommentCreate,
  IProjectCommentLike,
  IProjectCommentDisLike,
  IProjectCommentReport,
  IProjectCommentList,
  IPaginateCommentList,
} from "../types/comment"
import {
  funcCheckProjectById,
  funcCheckCommentByIdProfile,
  funcFindCommentLikeAndReport,
  funcFindCommentDislikeAndReport,
  funcCheckIdVoteAndProjectId,
  funcCheckUserLike,
  funcCheckUserDislike,
  funCountLikeAndReport,
  funcCountDislikeAndReport,
  funcCheckUserReport,
  funcCheckCommentById,
  returnData,
  commentListResp
} from '../utils/comment'
import {
  commentForContestEntry,
  getCommentInfo
} from "../helpers/contract/comment"
import {
  checkSpecialCharacter,
  checkSpecialCharacterForComment
} from "../helpers/validateFunction"
import ProfileModel from "../models/profile"
import ProjectModel from "../models/project"
import { validateVoting } from "../helpers/validateFunctionError"

const commentCreateServices = async (data: IProjectCommentCreate) => {
  const {
    projectId,
    address,
    comment,
    votingcontestsId
  } = data
  try {
    const dateTime = new Date().getTime()
    const commentValidate: String = await checkSpecialCharacterForComment(comment);
    const resProfiles = await ProfileModel
      .findOne({ address })
    if (!resProfiles) {
      throw `Can't find profiles`
    }
    const profileId = resProfiles._id
    const resProject = await
      funcCheckProjectById({ projectId })

    const resCommentByUser = await
      funcCheckCommentByIdProfile({
        profileId,
        projectId,
        votingcontestsId
      })

    const resCheckVoting = await
      funcCheckIdVoteAndProjectId({
        projectId,
        votingcontestsId
      })

    if (resCheckVoting &&
      (resProfiles && resProject) &&
      resCommentByUser) {
      if (process.env.VOTE_ADDRESS != "") {
        const commentForContract: any = await commentForContestEntry(
          votingcontestsId,
          projectId,
          address,
          commentValidate.toString()
        )
        if (commentForContract) {
          if (commentForContract.status !== true) {
            await validateVoting(commentForContract.message)
          }
        } else {
          throw `Smart contract ERROR!!`
        }
      }
      let commentInfo: any = null
      if (process.env.VOTE_ADDRESS != "") {
        commentInfo = await getCommentInfo(
          votingcontestsId,
          projectId,
          address
        )
      }

      const commentData = new CommentModel({
        numberComment: commentInfo ? +commentInfo.commentId : -1,
        votingContest: resCheckVoting._id,
        project: projectId,
        profile: resProfiles._id,
        comment: commentValidate,
        createdAt: dateTime,
        updatedAt: dateTime,
      })
      let savedComment: any = await commentData.save()
      return {
        data: {
          ...savedComment._doc,
          profile: {
            _id: resProfiles._id,
            name: resProfiles.name,
            role: resProfiles.role,
            image: resProfiles.image,
            address: resProfiles.address,
          }
        }
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const commentLikeServices = async (data: IProjectCommentLike) => {
  let {
    commentId,
    projectId,
    address,
    votingcontestsId
  } = data

  try {

    const resCheckComment = await
      funcCheckCommentById({ commentId })

    const resProject = await
      funcCheckProjectById({ projectId })

    const resProfiles = await ProfileModel
      .findOne({ address })
    if (!resProfiles) {
      throw `Can't find profiles`
    }

    const resFinedComment = await
      funcFindCommentLikeAndReport({ commentId, projectId })

    const resCheckVoting = await
      funcCheckIdVoteAndProjectId({
        projectId,
        votingcontestsId
      })

    if (resCheckVoting &&
      (resProject && resProfiles) &&
      resFinedComment &&
      resCheckComment
    ) {
      const dateTime = new Date().getTime()
      const checkUserLike = await funcCheckUserLike({
        commentId: commentId,
        profileId: resProfiles._id,
      })

      if (checkUserLike) {
        // const countLike = funCountLikeAndReport
        //   ({ userLikeReport: true },
        //     resFinedComment.likeCount)

        const updateComment = await CommentModel
          .findOneAndUpdate({
            _id: commentId,
          }, {
            $pull: {
              like: resProfiles._id,
            },
            $inc: {
              likeCount: -1
            },
            // likeCount: countLike,
            updatedAt: dateTime
          }, {
            returnOriginal: false
          })

        return {
          data: returnData(updateComment)
        }

      } else {
        // const countLike = funCountLikeAndReport
        //   ({ userLikeReport: false },
        //     resFinedComment.likeCount)

        const updateComment = await CommentModel
          .findOneAndUpdate({
            _id: commentId,
            project: projectId
          }, {
            $push: {
              like: resProfiles._id,
            },
            votingContest: resCheckVoting._id,
            $inc: {
              likeCount: 1
            },
            // likeCount: countLike,
            updatedAt: dateTime
          }, {
            returnOriginal: false
          })
        return {
          data: returnData(updateComment)
        }
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const commentDisLikeServices = async (data: IProjectCommentDisLike) => {
  let {
    commentId,
    projectId,
    address,
    votingcontestsId
  } = data

  try {

    const resCheckComment = await
      funcCheckCommentById({ commentId })

    const resProject = await
      funcCheckProjectById({ projectId })

    const resProfiles = await ProfileModel
      .findOne({ address })
    if (!resProfiles) {
      throw `Can't find profiles`
    }

    const resFinedComment = await
      funcFindCommentDislikeAndReport({ commentId, projectId })

    const resCheckVoting = await
      funcCheckIdVoteAndProjectId({
        projectId,
        votingcontestsId
      })

    if (resCheckVoting &&
      (resProject && resProfiles) &&
      resFinedComment &&
      resCheckComment
    ) {
      const dateTime = new Date().getTime()
      const checkUserDislike = await funcCheckUserDislike({
        commentId: commentId,
        profileId: resProfiles._id,
      })

      if (checkUserDislike) {
        const updateComment = await CommentModel
          .findOneAndUpdate({
            _id: commentId,
          }, {
            $pull: {
              dislike: resProfiles._id,
            },
            $inc: {
              dislikeCount: -1
            },
            updatedAt: dateTime
          }, {
            returnOriginal: false
          })

        return {
          data: returnData(updateComment)
        }

      } else {
        const updateComment = await CommentModel
          .findOneAndUpdate({
            _id: commentId,
            project: projectId
          }, {
            $push: {
              dislike: resProfiles._id,
            },
            votingContest: resCheckVoting._id,
            $inc: {
              dislikeCount: 1
            },
            updatedAt: dateTime
          }, {
            returnOriginal: false
          })
        return {
          data: returnData(updateComment)
        }
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const commentReportServices = async (data: IProjectCommentReport) => {
  let {
    commentId,
    projectId,
    address,
    votingcontestsId
  } = data
  try {

    const resCheckComment = await
      funcCheckCommentById({ commentId })

    const resProject = await
      funcCheckProjectById({ projectId })

    const resProfiles = await ProfileModel.findOne({
      address
    })
    if (!resProfiles) {
      throw `Can't find profiles`
    }
    const resFinedComment = await
      funcFindCommentLikeAndReport({ commentId, projectId })

    const resCheckVoting = await
      funcCheckIdVoteAndProjectId({
        projectId,
        votingcontestsId
      })

    if (resCheckVoting &&
      (resProject && resProfiles) &&
      resFinedComment &&
      resCheckComment
    ) {
      const dateTime = new Date().getTime()
      const checkUserReport = await funcCheckUserReport
        ({
          commentId: commentId,
          profileId: resProfiles._id,
        })

      if (checkUserReport) {
        const countReport = funCountLikeAndReport
          ({ userLikeReport: true },
            resFinedComment.reportCount)

        const updateComment = await CommentModel
          .findOneAndUpdate({
            _id: commentId,
            project: projectId
          }, {
            $pull: {
              report: resProfiles._id,
            },
            votingContest: resCheckVoting._id,
            reportCount: countReport,
            updatedAt: dateTime
          }, {
            returnOriginal: false
          })
        return {
          data: returnData(updateComment)
        }
      } else {

        const countReport = funCountLikeAndReport
          ({ userLikeReport: false },
            resFinedComment.reportCount)

        const updateComment = await CommentModel
          .findOneAndUpdate({
            _id: commentId,
            project: projectId
          }, {
            $push: {
              report: resProfiles._id,
            },
            votingContest: resCheckVoting._id,
            reportCount: countReport,
            updatedAt: dateTime
          }, {
            returnOriginal: false
          })
        return {
          data: returnData(updateComment)
        }
      }

    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const commentListServices = async (data: IProjectCommentList) => {
  const {
    projectId,
    votingcontestsId,
    sort: sortData,
    nameToken,
    name
  } = data
  let query: IPaginateCommentList = {}
  let page = 0
  let sort = JSON.parse('{"' + sortData + '":-1}')
  // const sort = sortData === 'likeCount'
  //   ? `-${SORTLISTTYPECOMMENT[0]}` : `-${SORTLISTTYPECOMMENT[1]}`
  if (!projectId && !nameToken && !name) {
    throw "Cannot find project"
  }
  let queryForDetailProject = null
  if (data.name) {
    queryForDetailProject = {
      name: data.name,
      active: true
    }
  } else if (data.nameToken) {
    queryForDetailProject = {
      nameToken: (data.nameToken).toUpperCase(),
      active: true
    }
  } else {
    queryForDetailProject = {
      _id: data.projectId,
      active: true
    }
  }
  const detailProject = await ProjectModel.findOne(queryForDetailProject).select({
    nameToken: 1,
    icon: 1,
    name: 1,
  })
  if (
    data &&
    data.page
  ) {
    page = data.page
  }
  if (
    data &&
    (data.nameToken || data.name)
  ) {
    query.project = detailProject._id
  }
  if (
    data &&
    data.projectId
  ) {
    query.project = projectId
  }

  const limit = data.limit
  const skip = page <= 1 ? 0 : ((page - 1) * limit)
  const selectProfile = {
    _id: 1,
    role: 1,
    name: 1,
    image: 1,
    address: 1
  }
  const selectComment = {
    updatedAt: 0,
    active: 0
  }
  // query.project = projectId
  query.votingContest = votingcontestsId
  query.active = true
  try {
    const count: number = await CommentModel.countDocuments(query)
    if (count < skip) {
      return {
        detailProject: detailProject,
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await CommentModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .populate('profile', selectProfile)
      .select(selectComment)
      .lean()

    return {
      detailProject: detailProject,
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? commentListResp(result, data.userId) : [],
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  commentCreateServices,
  commentLikeServices,
  commentDisLikeServices,
  commentReportServices,
  commentListServices
}