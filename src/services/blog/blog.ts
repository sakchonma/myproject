import BlogModel from "../../models/blog"
import ProfileModel from "../../models/profile"
import BlogViewModel from "../../models/blogView"
import BlogTempModel from "../../models/blogTemp"
import BlogFollowModel from "../../models/blogFollow"
import BlogTransferModel from "../../models/blogTransfer"
import BlogLikeTimeStampModel from "../../models/blogLikeTimeStamp"
import {
  checkSortList,
  checkBlogSocial
} from "../../utils/blog/blog"
import {
  IDetailBlog,
  IListBlog,
  IQueryBlog,
  ILikeBlog,
  IShareBlog,
  IDislikeBlog,
  IReportBlog,
  IListBlogTrending,
  IListHighlightBlog,
  IListRelatedBlog,
  IUpdateBlogContract,
  IUpdateIsPublishBlog
} from "../../types/blog"
import { prepareQuery } from "../../helpers/query"
import { checkPageLimit } from "../../helpers/validateFunction"
import BlogLikeModel from "../../models/blogLike"
import BlogDislikeModel from "../../models/blogDislike"
import BlogShareModel from "../../models/blogShare"
import BlogReportModel from "../../models/blogReport"
import { COUNTVIEW_CONFIG, SORTLISTTYPE } from "../../consts/blog"
import { STATUSTRANSFER } from "../../consts/blogtransfer"
import { getUserBlogPaidStatusList, getBlogInfo } from "../../helpers/contract/blog"
import {
  getListBlogRadis
} from "../../utils/blog/blog"
import Web3 from 'web3'
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const detailBlog = async (data: IDetailBlog) => {
  try {
    const result: any = await BlogModel
      .findOne({
        _id: data.blogId,
        active: true,
        isBan: false,
        isDelete: false
      })
      .populate({
        path: 'profile',
        select: 'address image name',
      })
      .populate({
        path: 'tag',
        select: 'name',
      }).lean()

    if (!result) {
      throw `Blog is not found`
    }

    const dateTime = new Date().getTime()
    const blogView = await BlogViewModel.findOne({ ipAddress: data.ipAddress, blog: result._id }).sort({ createdAt: -1 })

    if (blogView) {
      const checkTime: number = dateTime - blogView.createdAt
      if (checkTime > COUNTVIEW_CONFIG) {
        await BlogModel.findOneAndUpdate(
          { _id: data.blogId },
          {
            $inc: {
              view: 1
            },
            updatedAt: dateTime,
          })
        const saveBlogView = new BlogViewModel({
          blog: data.blogId,
          ipAddress: data.ipAddress,
          createdAt: dateTime,
        })
        await saveBlogView.save()
      }
    } else {
      await BlogModel.findOneAndUpdate(
        { _id: data.blogId },
        {
          $inc: {
            view: 1
          },
          updatedAt: dateTime,
        })
      const saveBlogView = new BlogViewModel({
        blog: data.blogId,
        ipAddress: data.ipAddress,
        createdAt: dateTime,
      })
      await saveBlogView.save()
    }

    //Get total follow
    const getFollow = await BlogFollowModel.countDocuments(
      {
        profileOwnerBlog: result.profile._id
      }
    )

    let profileIdForQuery
    if (data.address) {
      // Find user like and dislike
      const profileDetail = await ProfileModel.findOne({ address: data.address }).lean()
      if (!profileDetail) {
        throw `User with public address is not found`
      }
      profileIdForQuery = profileDetail._id
    }

    const resultBlog: any = await BlogModel.aggregate([
      {
        $match: {
          _id: ObjectId(data.blogId.toString()),
          active: true,
          isBan: false,
          isDelete: false
        }
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "as": "profile"
        },
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "tags",
          "localField": "tag",
          "foreignField": "_id",
          "as": "tag"
        },
      },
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
        "$lookup":
        {
          "from": "blogcomments",
          "localField": "_id",
          "foreignField": "blog",
          "pipeline": [
            {
              $count: "totalComment",
            },
          ],
          "as": "blogcomment"
        },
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
        "$lookup":
        {
          "from": "blogshares",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$blog", "$$blog_id"]
                }
              }
            },
            {
              $group:
              {
                _id: "$blog",
                size: { $sum: { $size: "$ipAddress" } },
              }
            },
          ],
          "as": "blogshare"
        },
      },
      {
        "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          body: 1,
          type: 1,
          tag: {
            _id: 1,
            name: 1
          },
          isBan: 1,
          countChar: 1,
          image: 1,
          active: 1,
          statusApprove: 1,
          shortDescription: 1,
          blogPrice: 1,
          shortBody: {
            $ifNull: ["$shortBody", null]
          },
          isPaidType: {
            $ifNull: ["$isPaidType", false]
          },
          createdAt: { $toLong: "$createdAt" },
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
          totalEventReward: {
            $ifNull: ["$blogreward.totalRewardAmount", 0]
          },
          totalComment: {
            $ifNull: ["$blogcomment.totalComment", 0]
          },
          totalView: {
            $ifNull: ["$view", 0]
          },
          totalShare: {
            $ifNull: ["$blogshare.size", 0]
          },
          blogContractId: {
            $ifNull: ["$blogContractId", null]
          },
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      }
    ])

    resultBlog[0].isBuy = true
    if (resultBlog[0].isPaidType && (resultBlog[0].profile._id.toString() != profileIdForQuery)) {
      const checkViewBlog = await BlogTransferModel.findOne({ buyer: profileIdForQuery, blog: resultBlog[0]._id })
      if (checkViewBlog) {
        if (checkViewBlog.status != STATUSTRANSFER[2]) {
          // Connect to Smart Contract
          if (process.env.BLOGING_ADDRESS !== '' && (result.blogContractId || result.blogContractId != undefined)) {
            const resultContract: any = await getUserBlogPaidStatusList(data.address, [result.blogContractId])
            if (resultContract.length > 0) {
              if (resultContract[0]) {
                await BlogTransferModel.findOneAndUpdate({ _id: checkViewBlog._id }, { status: STATUSTRANSFER[2] })
                resultBlog[0].isBuy = true
              } else {
                if (!result.isPublish) {
                  throw `Blog is not found`
                }
                resultBlog[0].body = ""
                resultBlog[0].isBuy = false
              }
            } else {
              throw `Smart contract ERROR!`
            }
          }
        }
      } else {
        if (!result.isPublish) {
          throw `Blog is not found`
        }
        resultBlog[0].body = ""
        resultBlog[0].isBuy = false
      }
    }

    return {
      data: resultBlog.length ? {
        ...resultBlog[0],
        totalFollow: getFollow
      } : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listBlog = async (data: IListBlog) => {
  try {
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }

    let query: IQueryBlog = {}
    query.active = true
    query.isBan = false
    query.isDelete = false
    query.isPublish = true

    const page = data.page ? data.page : 0;
    const limit = data.limit

    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const profileIdForQuery = profileData ? profileData._id : ""

    const nameRadis = 'BlogListRedis'
    const resultRedis = await getListBlogRadis(
      nameRadis,
      profileIdForQuery,
      query,
    )
    let result = resultRedis.data;
  
    const titlePattern = data && data.title ? new RegExp(await prepareQuery(data.title), 'i') : null;
    const typesPattern = data && data.type ? data.type.replace(/ /g, '').split(',') : null;
    const tagsPattern = data && data.tagId ? data.tagId.replace(/ /g, '').split(',') : null;

    result = result.filter(item =>
      (titlePattern ? titlePattern.test(item.title) : true) &&
      (typesPattern ? typesPattern.some(type => item.type.includes(type)) : true) &&
      (tagsPattern ? tagsPattern.some(tag => item.tag.includes(tag)) : true)
    );

    const sortBy = data.sort || SORTLISTTYPE[2];

    result.sort((a, b) => {
      switch (sortBy) {
        case SORTLISTTYPE[0]:
        case SORTLISTTYPE[1]:
          return b[sortBy].localeCompare(a[sortBy]);
        default:
          return b[sortBy] - a[sortBy];
      }
    });
    
    let count = result.length
    result = await checkPageLimit(result, data.limit, data.page)
    if (!data.title && !data.type && !data.tagId) {
      count = resultRedis.data.length
    }

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result && result.length > 0 ? result : [],
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const likeBlog = async (data: ILikeBlog) => {
  try {
    //Find profile data
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }

    //Find blog
    const blogData = await BlogModel.findOne({ _id: data.blogId, active: true }).lean()
    if (!blogData) {
      throw `Blog is not found.`
    }
    const dateTime = new Date().getTime()

    //Find Bloglike 
    const foundBlogLike = await BlogLikeModel.findOne({
      blog: data.blogId
    })
      .select({
        profile: 1
      })
      .lean()

    let result = null
    let statusLike = true

    //Not found blog like
    if (!foundBlogLike) {
      const newBlogLike = new BlogLikeModel({
        profile: [profileData._id],
        blog: data.blogId,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      result = await newBlogLike.save()

      await BlogLikeTimeStampModel.findOneAndUpdate(
        {
          profile: profileData._id,
          blog: data.blogId,
        },
        {
          updatedAt: dateTime
        },
        { upsert: true, setDefaultsOnInsert: true, new: true }
      )
    } else {
      const foundLike = await BlogLikeModel.findOne({ blog: data.blogId, profile: profileData._id }).lean()

      //Not found like then push to array
      if (!foundLike) {
        result = await BlogLikeModel.findOneAndUpdate({
          blog: data.blogId,
        }, {
          $push: {
            profile: profileData._id
          },
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })

        await BlogLikeTimeStampModel.findOneAndUpdate(
          {
            profile: profileData._id,
            blog: data.blogId,
          },
          {
            updatedAt: dateTime
          },
          { upsert: true, setDefaultsOnInsert: true, new: true }
        )
      } else {
        //Unlike
        result = await BlogLikeModel.findOneAndUpdate({
          blog: data.blogId,
        }, {
          $pull: {
            profile: profileData._id
          },
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })
        statusLike = false
      }

      const foundDislike = await BlogDislikeModel.findOne({ blog: data.blogId, profile: profileData._id }).lean()
      if (foundDislike) {
        await BlogDislikeModel.findOneAndUpdate({
          blog: data.blogId,
        }, {
          $pull: {
            profile: profileData._id
          }
        })
      }
    }

    return {
      data: {
        blogId: blogData._id,
        statusLike: statusLike,
        address: data.address,
        like: result.profile.length
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const dislikeBlog = async (data: IDislikeBlog) => {
  try {
    //Find profile data
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }

    //Find blog
    const blogData = await BlogModel.findOne({ _id: data.blogId, active: true }).lean()
    if (!blogData) {
      throw `Blog is not found.`
    }
    const dateTime = new Date().getTime()

    //Find Blogdislike 
    const foundBlogDislike = await BlogDislikeModel.findOne({
      blog: data.blogId
    })
      .select({
        profile: 1
      })
      .lean()

    let result = null
    let statusDislike = true

    //Not found blog dislike
    if (!foundBlogDislike) {
      const newBlogDislike = new BlogDislikeModel({
        profile: [profileData._id],
        blog: data.blogId,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      result = await newBlogDislike.save()
    } else {
      const foundDislike = await BlogDislikeModel.findOne({ blog: data.blogId, profile: profileData._id }).lean()

      //Not found dislike then push to array
      if (!foundDislike) {
        result = await BlogDislikeModel.findOneAndUpdate({
          blog: data.blogId,
        }, {
          $push: {
            profile: profileData._id
          },
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })
      } else {
        //Unlike
        result = await BlogDislikeModel.findOneAndUpdate({
          blog: data.blogId,
        }, {
          $pull: {
            profile: profileData._id
          },
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })
        statusDislike = false
      }

      const foundLike = await BlogLikeModel.findOne({ blog: data.blogId, profile: profileData._id }).lean()
      if (foundLike) {
        await BlogLikeModel.findOneAndUpdate({
          blog: data.blogId,
        }, {
          $pull: {
            profile: profileData._id
          }
        })
      }
    }

    return {
      data: {
        blogId: blogData._id,
        statusDislike: statusDislike,
        address: data.address,
        dislike: result.profile.length
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const shareBlog = async (data: IShareBlog) => {
  try {
    let profileAndIp: any = {
      ipAddress: data.ipAddress
    }
    if (data.address !== "") {
      //Find profile data
      const profileData = await ProfileModel.findOne({ address: data.address }).lean()
      if (!profileData) {
        throw `User with public address is not found`
      }
      profileAndIp.profile = profileData._id
    }

    if (!await checkBlogSocial(data.social)) {
      throw `Social is wrong`
    }

    //Find blog
    const blogData = await BlogModel.findOne({ _id: data.blogId, active: true }).lean()
    if (!blogData) {
      throw `Blog is not found.`
    }
    const dateTime = new Date().getTime()

    //Find blog'share, Insert if not found 
    const foundShare = await BlogShareModel.findOneAndUpdate(
      {
        blog: data.blogId,
        social: data.social
      },
      {
        $addToSet: {
          ...profileAndIp
        },
        updatedAt: dateTime
      },
      { upsert: true, setDefaultsOnInsert: true, new: true }
    )
    return {
      data: {
        blogId: blogData._id,
        address: data.address,
        share: foundShare.ipAddress.length
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const reportBlog = async (data: IReportBlog) => {
  try {
    //Find profile data
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }

    //Find blog
    const blogData = await BlogModel.findOne({ _id: data.blogId, active: true }).lean()
    if (!blogData) {
      throw `Blog is not found.`
    }

    //Find blog report data and check reported
    const blogReportData = await BlogReportModel.findOne({ blog: data.blogId, profile: profileData._id }).lean()
    if (blogReportData) {
      throw `You have already reported`
    }

    const dateTime = new Date().getTime()

    const newBlogReport: any = new BlogReportModel({
      profile: profileData._id,
      blog: data.blogId,
      reportMessage: data.reportMessage,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newBlogReport.save()

    return {
      data: {
        blogId: newBlogReport.blog,
        reportMessage: newBlogReport.reportMessage,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listBlogTrending = async (data: IListBlogTrending) => {
  try {
    let query: IQueryBlog = {}
    query.active = true
    query.isBan = false
    query.isDelete = false
    query.isPublish = true

    if (data.previousDay && data.previousDay < 0) {
      throw `Please enter a number greater than zero.`
    }
    const dateTime = new Date()
    const page = data.page ? data.page : 0;
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const profileIdForQuery = profileData ? profileData._id : ""
    const dateForQuery = data.previousDay ? dateTime.setDate(dateTime.getDate() - data.previousDay) : dateTime.setDate(dateTime.getDate() - 7)

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const count: number = await BlogModel.countDocuments(query)

    const result = await BlogModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "blogviews",
          "let": { blog_id: '$_id' },
          "pipeline": [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$blog", "$$blog_id"] },
                    { $gte: ["$createdAt", new Date(dateForQuery)] }
                  ]
                }
              }
            },
            {
              $group: {
                _id: "$blog",
                totalView: { $sum: 1 },
              }
            }
          ],
          "as": "blogViewByPeriod"
        },
      },
      { "$unwind": { "path": "$blogViewByPeriod", "preserveNullAndEmptyArrays": true } },
      {
        $sort: { "blogViewByPeriod.totalView": -1 }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      }, {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "as": "profile"
        },
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } }, {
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
                isLike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
              }
            }
          ],
          "as": "bloglike"
        },
      }, {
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
                isDislike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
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
        },
      },
      { "$unwind": { "path": "$blogcomment", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "blogshares",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$blog", "$$blog_id"]
                }
              }
            },
            {
              $group:
              {
                _id: "$blog",
                size: { $sum: { $size: "$ipAddress" } },
              }
            },
          ],
          "as": "blogshare"
        },
      },
      {
        "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true },
      },
      {
        "$lookup":
        {
          "from": "blogtransfers",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                "$expr": {
                  $and: [
                    { $eq: ["$blog", "$$blog_id"] },
                    { $eq: ["$buyer", profileIdForQuery] }
                  ]
                }
              },
            }, {
              $project: {
                isBuy: { $cond: [{ $eq: ['$status', STATUSTRANSFER[2]] }, true, false] },
              }
            }
          ],
          "as": "blogtransfer"
        },
      },
      {
        "$unwind": { "path": "$blogtransfer", "preserveNullAndEmptyArrays": true },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          type: 1,
          active: 1,
          statusBlog: 1,
          countChar: 1,
          tag: 1,
          image: 1,
          totalView: "$view",
          shortDescription: 1,
          blogPrice: 1,
          total: 1,
          shortBody: {
            $ifNull: ["$shortBody", null]
          },
          isPaidType: {
            $ifNull: ["$isPaidType", false]
          },
          isBuy: {
            $ifNull: ["$blogtransfer.isBuy", false]
          },
          createdAt: { $toLong: "$createdAt" },
          publishedAt: { $toLong: "$publishedAt" },
          blogViewByPeriod: {
            "$ifNull": ["$blogViewByPeriod.totalView", 0]
          },
          totalDonate: { "$ifNull": ["$blogdonate.totalDonate", 0] },
          totalEventReward: { "$ifNull": ["$blogreward.totalRewardAmount", 0] },
          isLike: {
            $ifNull: ["$bloglike.isLike", false]
          },
          totalLike: {
            $ifNull: ["$bloglike.size", 0]
          },
          isDislike: {
            $ifNull: ["$blogdislike.isDislike", false]
          },
          totalDislike: {
            $ifNull: ["$blogdislike.size", 0]
          },
          totalComment: {
            $ifNull: ["$blogcomment.totalComment", 0]
          },
          totalShare: {
            $ifNull: ["$blogshare.size", 0]
          },
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      },
    ])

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

const listHighlightBlog = async (data: IListHighlightBlog) => {
  try {
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }

    let query: IQueryBlog = {}
    query.isHighlight = true
    query.active = true
    query.isBan = false
    query.isDelete = false
    query.isPublish = true

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await BlogModel.countDocuments(query)

    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const profileIdForQuery = profileData ? profileData._id : ""

    const result = await BlogModel.aggregate([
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
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
                isLike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
              }
            }
          ],
          "as": "bloglike"
        },
      }, {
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
                isDislike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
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
        },
      },
      { "$unwind": { "path": "$blogcomment", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "blogshares",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$blog", "$$blog_id"]
                }
              }
            },
            {
              $group:
              {
                _id: "$blog",
                size: { $sum: { $size: "$ipAddress" } },
              }
            },
          ],
          "as": "blogshare"
        },
      },
      {
        "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true },
      },
      {
        "$lookup":
        {
          "from": "blogtransfers",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                "$expr": {
                  $and: [
                    { $eq: ["$blog", "$$blog_id"] },
                    { $eq: ["$buyer", profileIdForQuery] }
                  ]
                }
              },
            }, {
              $project: {
                isBuy: { $cond: [{ $eq: ['$status', STATUSTRANSFER[2]] }, true, false] },
              }
            }
          ],
          "as": "blogtransfer"
        },
      },
      {
        "$unwind": { "path": "$blogtransfer", "preserveNullAndEmptyArrays": true },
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
          _id: 1,
          title: 1,
          type: 1,
          active: 1,
          statusBlog: 1,
          countChar: 1,
          totalView: "$view",
          tag: 1,
          image: 1,
          shortDescription: 1,
          blogPrice: 1,
          shortBody: {
            $ifNull: ["$shortBody", null]
          },
          isPaidType: {
            $ifNull: ["$isPaidType", false]
          },
          isBuy: {
            $ifNull: ["$blogtransfer.isBuy", false]
          },
          createdAt: { $toLong: "$createdAt" },
          publishedAt: { $toLong: "$publishedAt" },
          totalDonate: { "$ifNull": ["$blogdonate.totalDonate", 0] },
          totalEventReward: { "$ifNull": ["$blogreward.totalRewardAmount", 0] },
          isLike: {
            $ifNull: ["$bloglike.isLike", false]
          },
          totalLike: {
            $ifNull: ["$bloglike.size", 0]
          },
          isDislike: {
            $ifNull: ["$blogdislike.isDislike", false]
          },
          totalDislike: {
            $ifNull: ["$blogdislike.size", 0]
          },
          totalComment: {
            $ifNull: ["$blogcomment.totalComment", 0]
          },
          totalShare: {
            $ifNull: ["$blogshare.size", 0]
          },
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      },
    ])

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

const listRelatedBlog = async (data: IListRelatedBlog) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).select({ _id: 1 }).lean()
    const profileIdForQuery = profileData ? profileData._id : ""

    const blogData = await BlogModel.findOne({ _id: data.blogId, active: true }).select({ tag: 1 }).lean()
    if (!blogData) {
      throw `Blog is not found.`
    }

    const relatedBlog = await BlogModel.aggregate([{
      $match: {
        tag: {
          $in: blogData.tag
        },
        _id: {
          $ne: ObjectId(data.blogId.toString())
        },
        active: true,
        isBan: false,
        isDelete: false,
        isPublish: true
      },
    },
    {
      $sample: { size: data.limit }
    },
    {
      "$lookup":
      {
        "from": "profiles",
        "localField": "profile",
        "foreignField": "_id",
        "as": "profile"
      },
    },
    { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
    {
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
      },
    },
    { "$unwind": { "path": "$blogcomment", "preserveNullAndEmptyArrays": true } },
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
              isLike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
            }
          }
        ],
        "as": "bloglike"
      },
    }, {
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
              isDislike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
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
      "$lookup":
      {
        "from": "blogshares",
        "let": { blog_id: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$blog", "$$blog_id"]
              }
            }
          },
          {
            $group:
            {
              _id: "$blog",
              size: { $sum: { $size: "$ipAddress" } },
            }
          },
        ],
        "as": "blogshare"
      },
    },
    {
      "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true },
    },
    {
      "$lookup":
      {
        "from": "blogtransfers",
        "let": { blog_id: '$_id' },
        pipeline: [
          {
            $match: {
              "$expr": {
                $and: [
                  { $eq: ["$blog", "$$blog_id"] },
                  { $eq: ["$buyer", profileIdForQuery] }
                ]
              }
            },
          }, {
            $project: {
              isBuy: { $cond: [{ $eq: ['$status', STATUSTRANSFER[2]] }, true, false] },
            }
          }
        ],
        "as": "blogtransfer"
      },
    },
    {
      "$unwind": { "path": "$blogtransfer", "preserveNullAndEmptyArrays": true },
    },
    {
      $project: {
        _id: 1,
        title: 1,
        type: 1,
        active: 1,
        statusApprove: 1,
        countChar: 1,
        tag: 1,
        image: 1,
        shortDescription: 1,
        blogPrice: 1,
        shortBody: {
          $ifNull: ["$shortBody", null]
        },
        isPaidType: {
          $ifNull: ["$isPaidType", false]
        },
        isBuy: {
          $ifNull: ["$blogtransfer.isBuy", false]
        },
        totalView: "$view",
        createdAt: { $toLong: "$createdAt" },
        publishedAt: { $toLong: "$publishedAt" },
        totalDonate: {
          $ifNull: ["$blogdonate.totalDonate", 0]
        },
        totalEventReward: {
          $ifNull: ["$blogreward.totalRewardAmount", 0]
        },
        isLike: {
          $ifNull: ["$bloglike.isLike", false]
        },
        totalLike: {
          $ifNull: ["$bloglike.size", 0]
        },
        isDislike: {
          $ifNull: ["$blogdislike.isDislike", false]
        },
        totalDislike: {
          $ifNull: ["$blogdislike.size", 0]
        },
        totalComment: {
          $ifNull: ["$blogcomment.totalComment", 0]
        },
        totalShare: {
          $ifNull: ["$blogshare.size", 0]
        },
        profile: {
          _id: "$profile._id",
          role: "$profile.role",
          address: "$profile.address",
          image: "$profile.image",
          name: "$profile.name",
        }
      }
    }
    ])

    return {
      data: relatedBlog,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateBlogContract = async (data: IUpdateBlogContract) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    const checkBlog = await BlogModel.findOne({ _id: data.blogId })
    if (!checkBlog) {
      throw `blog is not found`
    }

    if (checkBlog.blogContractId) {
      throw `This blog is already has blogContractId`
    }

    const dateTime = new Date().getTime()
    if (!checkBlog.publishedAt) {
      await BlogModel.findOneAndUpdate({ _id: data.blogId }, { publishedAt: dateTime }, { new: true })
    }

    const resultUpdate: any = await BlogModel.findOneAndUpdate({
      _id: data.blogId
    }, {
      updatedAt: dateTime,
      blogContractId: data.blogContractId,
      isPublish: true,
    }, {
      new: true
    })

    return {
      data: {
        _id: resultUpdate._id,
        blogContractId: resultUpdate.blogContractId,
        isPublish: resultUpdate.isPublish,
        publishedAt: (new Date(resultUpdate.publishedAt)).getTime()
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateIsPublishBlog = async (data: IUpdateIsPublishBlog) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    const checkBlog = await BlogModel.findOne({ _id: data.blogId })
    if (!checkBlog) {
      throw `blog is not found`
    }
    const dateTime = new Date().getTime()
    if (!checkBlog.publishedAt) {
      await BlogModel.findOneAndUpdate({ _id: data.blogId }, { publishedAt: dateTime }, { new: true })
    }

    let setIsPublish = checkBlog.isPublish ? false : true
    const resultUpdate: any = await BlogModel.findOneAndUpdate({
      _id: data.blogId
    }, {
      isPublish: setIsPublish
    }, {
      new: true
    })

    return {
      data: {
        _id: resultUpdate._id,
        isPublish: resultUpdate.isPublish,
        publishedAt: (new Date(resultUpdate.publishedAt)).getTime()
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listLikedBlog = async (data: IListBlog) => {
  try {
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }

    let query: IQueryBlog = {}
    query.active = true
    query.isBan = false
    query.isDelete = false
    query.isPublish = true


    const page = data.page ? data.page : 0;
    const dataSort = data.sort ? data.sort : 'createdAt'
    const dataSortAsc = data.sortAsc ? data.sortAsc : false
    let sort = dataSortAsc ? JSON.parse('{"' + dataSort + '":1}') : JSON.parse('{"' + dataSort + '":-1}')

    if (
      data &&
      data.title
    ) {
      query.title = { '$regex': await prepareQuery(data.title), '$options': 'i' }
    }

    if (
      data &&
      data.tagId
    ) {
      const tags = data.tagId.replace(/ /g, '').split(',')
      query.tag = { $in: tags.map(item => ObjectId(item)) }
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const profileIdForQuery = profileData ? profileData._id : ""

    const count = await BlogModel.aggregate([
      {
        $match: query
      },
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
                isLike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
              }
            }
          ],
          "as": "bloglike"
        },
      }, {
        "$unwind": { "path": "$bloglike", "preserveNullAndEmptyArrays": true },
      },
      {
        $match: {
          'bloglike.isLike': true
        }
      },
      {
        $count: "total"
      }
    ])

    const result = await BlogModel.aggregate([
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
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
        },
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
                isLike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
              }
            }
          ],
          "as": "bloglike"
        },
      }, {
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
                isDislike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
              }
            }
          ],
          "as": "blogdislike"
        },
      },
      {
        "$unwind": { "path": "$blogdislike", "preserveNullAndEmptyArrays": true }
      }, {
        "$lookup":
        {
          "from": "blogshares",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$blog", "$$blog_id"]
                }
              }
            },
            {
              $group:
              {
                _id: "$blog",
                size: { $sum: { $size: "$ipAddress" } },
              }
            },
          ],
          "as": "blogshare"
        },
      },
      {
        "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true },
      },
      {
        "$lookup":
        {
          "from": "blogtransfers",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                "$expr": {
                  $and: [
                    { $eq: ["$blog", "$$blog_id"] },
                    { $eq: ["$buyer", profileIdForQuery] }
                  ]
                }
              },
            }, {
              $project: {
                isBuy: { $cond: [{ $eq: ['$status', STATUSTRANSFER[2]] }, true, false] },
              }
            }
          ],
          "as": "blogtransfer"
        },
      },
      {
        "$unwind": { "path": "$blogtransfer", "preserveNullAndEmptyArrays": true },
      },
      {
        "$lookup":
        {
          "from": "blogliketimestamps",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                "$expr": {
                  $and: [
                    { $eq: ["$blog", "$$blog_id"] },
                    { $eq: ["$profile", profileIdForQuery] }
                  ]
                }
              },
            }
          ],
          "as": "blogliketimestamp"
        },
      },
      { "$unwind": { "path": "$blogliketimestamp", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          'bloglike.isLike': true
        }
      },
      {
        $project: {
          _id: 1,
          title: 1,
          type: 1,
          active: 1,
          statusApprove: 1,
          countChar: 1,
          tag: 1,
          image: 1,
          shortDescription: 1,
          blogPrice: 1,
          shortBody: {
            $ifNull: ["$shortBody", null]
          },
          isPaidType: {
            $ifNull: ["$isPaidType", false]
          },
          isBuy: {
            $ifNull: ["$blogtransfer.isBuy", false]
          },
          totalView: "$view",
          createdAt: { $toLong: "$createdAt" },
          publishedAt: { $toLong: "$publishedAt" },
          likedAt: {
            $ifNull: [{ $toLong: "$blogliketimestamp.updatedAt" }, null]
          },
          totalDonate: {
            $ifNull: ["$blogdonate.totalDonate", 0]
          },
          totalEventReward: {
            $ifNull: ["$blogreward.totalRewardAmount", 0]
          },
          isLike: {
            $ifNull: ["$bloglike.isLike", false]
          },
          totalLike: {
            $ifNull: ["$bloglike.size", 0]
          },
          isDislike: {
            $ifNull: ["$blogdislike.isDislike", false]
          },
          totalDislike: {
            $ifNull: ["$blogdislike.size", 0]
          },
          totalComment: {
            $ifNull: ["$blogcomment.totalComment", 0]
          },
          totalShare: {
            $ifNull: ["$blogshare.size", 0]
          },
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          },
          writer: "$profile.name",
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
    ])

    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listPurchaseBlog = async (data: IListBlog) => {
  try {
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }

    let query: IQueryBlog = {}
    query.active = true
    query.isBan = false
    query.isDelete = false

    const page = data.page ? data.page : 0;
    const sort = data.sort ? data.sort == 'purchasedAt' ? { 'blogtransfer.purchasedAt': - 1 } : JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }

    if (
      data &&
      data.title
    ) {
      query.title = { '$regex': await prepareQuery(data.title), '$options': 'i' }
    }

    if (
      data &&
      data.tagId
    ) {
      const tags = data.tagId.replace(/ /g, '').split(',')
      query.tag = { $in: tags.map(item => ObjectId(item)) }
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const profileIdForQuery = profileData ? profileData._id : ""

    const count = await BlogModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "blogtransfers",
          "localField": "_id",
          "foreignField": "blog",
          "as": "blogtransfer"
        },
      },
      { "$unwind": { "path": "$blogtransfer", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          'blogtransfer.buyer': profileIdForQuery,
          'blogtransfer.status': STATUSTRANSFER[2]
        }
      },
      {
        $count: "total"
      }
    ])

    const result = await BlogModel.aggregate([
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
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
        },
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
                isLike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
              }
            }
          ],
          "as": "bloglike"
        },
      }, {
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
                isDislike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
              }
            }
          ],
          "as": "blogdislike"
        },
      },
      {
        "$unwind": { "path": "$blogdislike", "preserveNullAndEmptyArrays": true }
      }, {
        "$lookup":
        {
          "from": "blogshares",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$blog", "$$blog_id"]
                }
              }
            },
            {
              $group:
              {
                _id: "$blog",
                size: { $sum: { $size: "$ipAddress" } },
              }
            },
          ],
          "as": "blogshare"
        },
      },
      {
        "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true },
      },
      {
        "$lookup":
        {
          "from": "blogtransfers",
          "localField": "_id",
          "foreignField": "blog",
          "as": "blogtransfer"
        },
      },
      { "$unwind": { "path": "$blogtransfer", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          'blogtransfer.buyer': profileIdForQuery,
          'blogtransfer.status': STATUSTRANSFER[2]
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
          _id: 1,
          title: 1,
          type: 1,
          active: 1,
          statusApprove: 1,
          countChar: 1,
          tag: 1,
          image: 1,
          shortDescription: 1,
          blogPrice: 1,
          shortBody: {
            $ifNull: ["$shortBody", null]
          },
          isPaidType: {
            $ifNull: ["$isPaidType", false]
          },
          totalView: "$view",
          createdAt: { $toLong: "$createdAt" },
          publishedAt: { $toLong: "$publishedAt" },
          purchasedAt: {
            $ifNull: [{ $toLong: "$blogtransfer.purchasedAt" }, null]
          },
          totalDonate: {
            $ifNull: ["$blogdonate.totalDonate", 0]
          },
          totalEventReward: {
            $ifNull: ["$blogreward.totalRewardAmount", 0]
          },
          isLike: {
            $ifNull: ["$bloglike.isLike", false]
          },
          totalLike: {
            $ifNull: ["$bloglike.size", 0]
          },
          isDislike: {
            $ifNull: ["$blogdislike.isDislike", false]
          },
          totalDislike: {
            $ifNull: ["$blogdislike.size", 0]
          },
          totalComment: {
            $ifNull: ["$blogcomment.totalComment", 0]
          },
          totalShare: {
            $ifNull: ["$blogshare.size", 0]
          },
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          },
          writer: "$profile.name",
        }
      }
    ])

    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const refreshBlogPrice = async (data: IUpdateBlogContract) => {
  try {
    const foundBlog = await BlogModel.findOne({ _id: data.blogId })
      .select({ blogContractId: 1, blogPrice: 1 })
      .lean()
    if (!foundBlog) {
      throw `Blog is not found`
    }
    if (!foundBlog.blogContractId) {
      throw `This blog don't have blogContractId.`
    }
    let blogPrice = foundBlog.blogPrice
    if (process.env.BLOGING_ADDRESS !== '') {
      const contractBlogPrice: any = await getBlogInfo(foundBlog.blogContractId)
      if (contractBlogPrice) {
        blogPrice = +Web3.utils.fromWei(contractBlogPrice.price)
      }
    }

    const dateTime = new Date().getTime()
    const resultUpdate: any = await BlogModel.findOneAndUpdate({
      _id: data.blogId
    }, {
      blogPrice: blogPrice,
      isPaidType: blogPrice > 0 ? true : false,
      updatedAt: dateTime
    }, {
      new: true
    })

    await BlogTempModel.findOneAndUpdate({
      blog: data.blogId
    }, {
      blogPrice: blogPrice,
      isPaidType: blogPrice > 0 ? true : false,
      updatedAt: dateTime
    }, {
      new: true
    })

    return {
      data: {
        _id: resultUpdate._id,
        blogContractId: resultUpdate.blogContractId,
        blogPrice: resultUpdate.blogPrice
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  detailBlog,
  listBlog,
  likeBlog,
  dislikeBlog,
  shareBlog,
  reportBlog,
  listBlogTrending,
  listHighlightBlog,
  listRelatedBlog,
  updateBlogContract,
  updateIsPublishBlog,
  listLikedBlog,
  listPurchaseBlog,
  refreshBlogPrice
}