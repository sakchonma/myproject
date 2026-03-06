import BlogCommentModel from "../../models/blogComment"
import BlogModel from "../../models/blog"
import ProfileModel from "../../models/profile"
import {
  ICreateBlogComment,
  IListBlogComment,
  IQueryBlogComment,
  ILikeBlogComment,
  IDislikeBlogComment,
  IReportBlogComment
} from "../../types/blogComment"
import {
  checkSortListComment,
} from "../../utils/blog/blogComment"
import { checkSpecialCharacterForComment } from "../../helpers/validateFunction"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createBlogComment = async (data: ICreateBlogComment) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (!profileData) {
      throw `User with public address is not found`
    }
    const blogData = await BlogModel.findOne({ _id: data.blogId, active: true }).select({ _id: 1 }).lean()
    if (!blogData) {
      throw `Blog is not found.`
    }
    const newBlog: any = new BlogCommentModel({
      blog: data.blogId,
      comment: data.comment,
      profile: profileData._id,
      active: true,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newBlog.save()

    return {
      data: {
        _id: newBlog._id,
        like: newBlog.like,
        dislike: newBlog.dislike,
        likeCount: newBlog.likeCount,
        dislikeCount: newBlog.dislikeCount,
        report: newBlog.report,
        reportCount: newBlog.reportCount,
        comment: newBlog.comment,
        active: newBlog.active,
        createdAt: new Date(newBlog.createdAt).getTime(),
        updatedAt: new Date(newBlog.updatedAt).getTime(),
        blog: newBlog.blog,
        profile: {
          _id: profileData._id,
          role: profileData.role,
          address: profileData.address,
          image: profileData.image,
          name: profileData.name,
        },
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listBlogComment = async (data: IListBlogComment) => {
  try {
    let query: IQueryBlogComment = {}
    let page = 0
    query.active = true
    let commentSort = null
    if (!await checkSortListComment(data.sort)) {
      throw `Sort is wrong`
    }

    let countPipeline: any = {
      "$lookup":
      {
        "from": "blogcomments",
        "localField": "_id",
        "foreignField": "blog",
        "pipeline": [
          {
            $count: "totalComment"
          },
        ],
        "as": "blogcomment"
      }
    }
    let countDocumentComment: any = {
      "$lookup":
      {
        "from": "blogcomments",
        "localField": "_id",
        "foreignField": "blog",
        "as": "blogcomment"
      }
    }
    let resultComment: any = {
      "$lookup":
      {
        "from": "blogcomments",
        "localField": "_id",
        "foreignField": "blog",
        "as": "blogcomment"
      }
    }

    if (!data.sort || data.sort == "createdAt") {
      const date = data.requestedAt ? new Date(data.requestedAt) : new Date()
      commentSort = 'blogcomment.createdAt'
      const queryComment: any = {
        $match: {
          createdAt: { $lte: date }
        }
      }
      // add query to top
      countPipeline.$lookup.pipeline.unshift(queryComment)
      // add query
      countDocumentComment.$lookup.pipeline = [queryComment]
      resultComment.$lookup.pipeline = [queryComment]
    } else {
      commentSort = `blogcomment.${data.sort}`
    }

    const sort = JSON.parse('{"' + commentSort + '":-1}')
    if (data.blogId) {
      query._id = ObjectId(data.blogId)
    }

    if (data && data.page) {
      page = data.page
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    let profileIdForQuery
    if (data.address) {
      // Find user like and dislike
      const profileDetail = await ProfileModel.findOne({ address: data.address }).lean()
      if (!profileDetail) {
        throw `User with public address is not found`
      }
      profileIdForQuery = profileDetail._id
    }

    const detailBlog = await BlogModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "as": "profile"
        },
      }, { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "blogdonates",
          "localField": "_id",
          "foreignField": "blog",
          "pipeline": [
            {
              "$group": {
                _id: "$blog",
                totalDonate: { $sum: "$amount" },
              }
            }
          ],
          "as": "blogdonate"
        },
      },
      { "$unwind": { "path": "$blogdonate", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "blogclaimrewards",
          "let": { blog_id: '$_id' },
          "pipeline": [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$blog", "$$blog_id"] },
                    { $eq: ["$claimStatus", false] }
                  ]
                }
              }
            },
            {
              "$lookup":
              {
                "from": "blogeventrewards",
                "localField": "blogEventReward",
                "foreignField": "_id",
                "as": "blogeventreward"
              },
            },
            { "$unwind": { "path": "$blogeventreward", "preserveNullAndEmptyArrays": true } },
            {
              $group:
              {
                _id: "$blog",
                totalUnclaimRewardAmount: { $sum: "$blogeventreward.rewardAmount" }
              }
            },
          ],
          "as": "blogunclaimreward"
        },
      },
      { "$unwind": { "path": "$blogunclaimreward", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "blogclaimrewards",
          "localField": "_id",
          "foreignField": "blog",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "blogeventrewards",
                "localField": "blogEventReward",
                "foreignField": "_id",
                "as": "blogeventreward"
              },
            },
            { "$unwind": { "path": "$blogeventreward", "preserveNullAndEmptyArrays": true } },
            {
              $group:
              {
                _id: "$blog",
                totalRewardAmount: { $sum: "$blogeventreward.rewardAmount" }
              }
            },
          ],
          "as": "blogreward"
        },
      },
      { "$unwind": { "path": "$blogreward", "preserveNullAndEmptyArrays": true } },
      {
        ...countPipeline
      },
      { "$unwind": { "path": "$blogcomment", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "bloglikes",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$blog", "$$blog_id"]
                }
              }
            }, {
              $project: {
                size: { $size: "$profile" },
                isLike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] },
              }
            }
          ],
          "as": "bloglike"
        },
      },
      {
        "$unwind": { "path": "$bloglike", "preserveNullAndEmptyArrays": true },
      }, {
        "$lookup":
        {
          "from": "blogdislikes",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$blog", "$$blog_id"]
                }
              }
            }, {
              $project: {
                size: { $size: "$profile" },
                isDislike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] },
                profile: "$profile"
              }
            }
          ],
          "as": "blogdislike"
        },
      },
      {
        "$unwind": { "path": "$blogdislike", "preserveNullAndEmptyArrays": true }
      },
      {
        $project: {
          _id: 1,
          title: 1,
          shortDescription: 1,
          image: 1,
          blogContractId: {
            $ifNull: ["$blogContractId", null]
          },
          isLike: {
            $ifNull: ["$bloglike.isLike", false]
          },
          isDislike: {
            $ifNull: ["$blogdislike.isDislike", false]
          },
          totalLike: {
            $ifNull: ["$bloglike.size", 0]
          },
          totalDislike: {
            $ifNull: ["$blogdislike.size", 0]
          },
          totalDonate: {
            $ifNull: ["$blogdonate.totalDonate", 0]
          },
          totalUnclaimEventReward: {
            $ifNull: ["$blogunclaimreward.totalUnclaimRewardAmount", 0]
          },
          totalEventReward: {
            $ifNull: ["$blogreward.totalRewardAmount", 0]
          },
          totalComment: {
            $ifNull: ["$blogcomment.totalComment", 0]
          },
          profile: {
            _id: "$profile._id",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      },
    ])

    const count = await BlogModel.aggregate(
      [
        {
          $match: {
            ...query
          }
        },
        {
          ...countDocumentComment
        }, {
          "$unwind": "$blogcomment"
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "blogcomment.profile",
            "foreignField": "_id",
            "as": "profile"
          }
        }, {
          "$unwind": "$profile"
        }, {
          $match: {
            'blogcomment.active': true
          }
        },
        {
          $count: "total"
        }
      ]
    )

    const result = await BlogModel.aggregate(
      [
        {
          $match: query
        },
        {
          ...resultComment
        }, {
          "$unwind": "$blogcomment"
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "blogcomment.profile",
            "foreignField": "_id",
            "as": "profile"
          }
        }, {
          "$unwind": "$profile"
        }, {
          $match: {
            'blogcomment.active': true
          }
        },
        {
          $sort: sort
        },
        {
          $skip: skip
        },
        {
          $limit: limit
        },
        {
          $project: {
            _id: "$blogcomment._id",
            isLike: { $cond: [{ $in: [profileIdForQuery, "$blogcomment.like"] }, true, false] },
            isDislike: { $cond: [{ $in: [profileIdForQuery, "$blogcomment.dislike"] }, true, false] },
            likeCount: "$blogcomment.likeCount",
            dislikeCount: "$blogcomment.dislikeCount",
            isReport: { $cond: [{ $in: [profileIdForQuery, "$blogcomment.report"] }, true, false] },
            reportCount: "$blogcomment.reportCount",
            comment: "$blogcomment.comment",
            active: "$blogcomment.active",
            createdAt: "$blogcomment.createdAt",
            profile: {
              _id: "$profile._id",
              role: "$profile.role",
              name: "$profile.name",
              image: "$profile.image",
              address: "$profile.address",
            }
          }
        }
      ]
    )

    return {
      detailBlog: { ...detailBlog[0] },
      count: count[0] ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : []
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const likeBlogComment = async (data: ILikeBlogComment) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }

    const blogCommentData = await BlogCommentModel.findOne({ _id: data.blogCommentId, active: true }).lean()
    if (!blogCommentData) {
      throw `Blog Comment is not found.`
    }

    const dateTime = new Date().getTime()
    let result = null
    let statusLike = true
    const findLike = await BlogCommentModel.findOne({ _id: data.blogCommentId, like: profileData._id }).lean()
    if (!findLike) {
      result = await BlogCommentModel.findOneAndUpdate({
        _id: data.blogCommentId,
      }, {
        $push: {
          like: profileData._id
        },
        $inc: {
          likeCount: 1
        },
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
    } else {
      result = await BlogCommentModel.findOneAndUpdate({
        _id: data.blogCommentId,
      }, {
        $pull: {
          like: profileData._id
        },
        $inc: {
          likeCount: -1
        },
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
      statusLike = false
    }

    const findDisLike = await BlogCommentModel.findOne({ _id: data.blogCommentId, dislike: profileData._id }).lean()
    if (findDisLike) {
      await BlogCommentModel.findOneAndUpdate({
        _id: data.blogCommentId,
      }, {
        $pull: {
          dislike: profileData._id
        },
        $inc: {
          dislikeCount: -1
        }
      })
    }

    return {
      data: {
        blogCommentId: result._id,
        statusLike: statusLike,
        address: data.address,
        like: result ? result.like.length : 0
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const dislikeBlogComment = async (data: IDislikeBlogComment) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }

    const blogCommentData = await BlogCommentModel.findOne({ _id: data.blogCommentId, active: true }).lean()
    if (!blogCommentData) {
      throw `Blog Comment is not found.`
    }

    const dateTime = new Date().getTime()
    let result = null
    let statusDislike = true
    const findDislike = await BlogCommentModel.findOne({ _id: data.blogCommentId, dislike: profileData._id }).lean()
    if (!findDislike) {
      result = await BlogCommentModel.findOneAndUpdate({
        _id: data.blogCommentId,
      }, {
        $push: {
          dislike: profileData._id
        },
        $inc: {
          dislikeCount: 1
        },
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
    } else {
      result = await BlogCommentModel.findOneAndUpdate({
        _id: data.blogCommentId,
      }, {
        $pull: {
          dislike: profileData._id
        },
        $inc: {
          dislikeCount: -1
        },
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
      statusDislike = false
    }

    const findLike = await BlogCommentModel.findOne({ _id: data.blogCommentId, like: profileData._id }).lean()
    if (findLike) {
      await BlogCommentModel.findOneAndUpdate({
        _id: data.blogCommentId,
      }, {
        $pull: {
          like: profileData._id
        },
        $inc: {
          likeCount: -1
        }
      })
    }

    return {
      data: {
        blogCommentId: result._id,
        statusDislike: statusDislike,
        address: data.address,
        dislike: result ? result.dislike.length : 0
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const reportBlogComment = async (data: IReportBlogComment) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const blogCommentData = await BlogCommentModel.findOne({ _id: data.blogCommentId, active: true })
    if (!blogCommentData) {
      throw `Blog Comment is not found`
    }

    const dateTime = new Date().getTime()
    let result = null
    let statusReport = true
    const findReport = await BlogCommentModel.findOne({ _id: data.blogCommentId, report: profileData._id }).lean()
    if (!findReport) {
      result = await BlogCommentModel.findOneAndUpdate({
        _id: data.blogCommentId,
      }, {
        $push: {
          report: profileData._id
        },
        $inc: {
          reportCount: 1
        },
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
    } else {
      result = await BlogCommentModel.findOneAndUpdate({
        _id: data.blogCommentId,
      }, {
        $pull: {
          report: profileData._id
        },
        $inc: {
          reportCount: -1
        },
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
      statusReport = false
    }

    return {
      data: {
        blogCommentId: result._id,
        statusReport: statusReport,
        address: data.address,
        report: result ? result.report.length : 0
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createBlogComment,
  listBlogComment,
  likeBlogComment,
  dislikeBlogComment,
  reportBlogComment
}