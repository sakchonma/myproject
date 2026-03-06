import BlogCommentModel from "../../../models/blogComment"
import {
  IBanBlogComment,
  IListReportBlogComment
} from "../../../types/blogComment"
import {loggerHistoryBlog} from "../../../middlewares/log"

const banBlogComment = async (data: IBanBlogComment) => {
  try {
    const dateTime = new Date().getTime()
    const updateComment = await BlogCommentModel
      .findOneAndUpdate({
        _id: data.blogCommentId
      }, {
        active: data.active,
        updatedAt: dateTime
      }, {
        new: true
      })

    await loggerHistoryBlog({
      profile: updateComment.profile,
      blog: updateComment.blog,
      action: 'admin ban blog comment',
      status: 'Ban',
      event: 'blog',
      text: 'Admin Ban Blog Comment',
      blogComment: updateComment._id
    })

    return {
      data: {
        _id: updateComment._id,
        active: updateComment.active
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listReportBlogComment = async (data: IListReportBlogComment) => {
  try {
    // Declare query,page,sort (query only blog which report field not empty)
    let query: any = {}
    query.report = { $exists: true, $not: { $size: 0 } }
    const page = data.page ? data.page : 0
    const sort = (data.sort && data.sortBy) ? JSON.parse('{"' + data.sort + '":"' + data.sortBy + '"}')
      : data.sort ? JSON.parse('{"' + data.sort + '"::-1}')
        : '-createdAt'

    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    if (data.active != null) { query.active = data.active }
    if (data.blogId) { query.blog = data.blogId }

    // Select blog field to cut off
    const selectBlogComment = {
      createdAt: 0,
      updatedAt: 0
    }
    // Count document
    const count: number = await BlogCommentModel.countDocuments(query)

    const result = await BlogCommentModel
      .find(query)
      .populate({
        path: 'profile',
        select: '_id address role name image address email'
      })
      .populate({
        path: 'blog',
        select: '_id title body type active countChar blogTemp tag isBan image shortDescription statusBlog isBan isHighlight',
      })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select(selectBlogComment)
      .lean()

    // Return blog comment data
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
  banBlogComment,
  listReportBlogComment
}