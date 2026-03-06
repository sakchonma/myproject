import CommentModel from "../../models/comment"
import {
  SORTLISTTYPECOMMENT
} from "../../consts/project"
import {
  IProjectCommentList,
  IProjectCommentBan,
  IPaginateCommentList
} from "../../types/comment"
import {
  funcCheckProjectById,
  funcCheckCommentById,
  setCommentResponse
} from '../../utils/comment'

const commentListServices = async (data: IProjectCommentList) => {
  const {
    projectId,
    votingcontestsId,
    sort: sortData
  } = data
  let query: IPaginateCommentList = {}
  let page = 0
  const sort = sortData === 'like'
    ? `-${SORTLISTTYPECOMMENT[0]}` : `-${SORTLISTTYPECOMMENT[1]}`
  if (
    data &&
    data.page
  ) {
    page = data.page
  }

  const limit = data.limit
  const skip = page <= 1 ? 0 : ((page - 1) * limit)
  query.project = projectId
  query.votingContest = votingcontestsId
  try {
    const count: number = await CommentModel.countDocuments(query)

    if (count < skip) {
      return {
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
      .populate('profile')
      .select({
        like: 0,
        report: 0,
      })
      .lean()
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setCommentResponse(result) : [],
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const commentBanServices = async (data: IProjectCommentBan) => {
  const { commentId, projectId, ban } = data

  const filter = { _id: commentId, project: projectId };
  const update = { active: ban ? false : true };

  try {

    const resCheckProject = await
      funcCheckProjectById({ projectId })

    const resCheckComment = await
      funcCheckCommentById({ commentId })

    if (resCheckProject && resCheckComment) {

      const updateComment = await CommentModel
        .findOneAndUpdate(filter, update)

      const updateCommentWithData = await CommentModel
        .findById(updateComment._id)
        .select({
          like: 0,
          report: 0,
        })
        .lean()

      return {
        data: updateCommentWithData
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

const commentListReportServices = async (data: any) => {
  try {
    // Declare query,page,sort (query only comment which report field not empty)
    let query: any = {}
    query.report = { $exists: true, $not: { $size: 0 } }
    let page = data.page ? data.page : 0
    let sort = (data.sort && data.sortBy) ? JSON.parse('{"' + data.sort + '":"' + data.sortBy + '"}')
      : data.sort ? JSON.parse('{"' + data.sort + '"::-1}')
        : '-createdAt'

    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    if (data.active != null) { query.active = data.active }

    // Select populate profile field
    const selectProfile = {
      _id: 1,
      role: 1,
      name: 1,
      email: 1,
      image: 1
    }
    // Select populate project field
    const selectProject = {
      _id: 1,
      name: 1,
      nameToken: 1,
      icon: 1
    }
    // Select populate votingContest field
    const selectVotingContest = {
      _id: 1,
      startTimeAt: 1,
      endTimeAt: 1,
      type: 1
    }
    // Select comment field to cut off
    const selectComment = {
      report: 0,
      like: 0,
      dislike: 0,
      createdAt: 0,
      updatedAt: 0
    }
    // Count document and check if count < skip then return empty array
    const count: number = await CommentModel.countDocuments(query)
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    // Find comment data which have been reported
    const result = await CommentModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .populate('profile', selectProfile)
      .populate('project', selectProject)
      .populate('votingContest', selectVotingContest)
      .select(selectComment)
      .lean()

    // Return comment data
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}


export {
  commentListServices,
  commentBanServices,
  commentListReportServices
}