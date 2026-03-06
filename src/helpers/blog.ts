import BlogModel from '../models/blog'
import BlogLikeModel from '../models/blogLike'
import BlogShareModel from '../models/blogShare'
import BlogCommentModel from '../models/blogComment'
import BlogClaimRewardModel from '../models/blogClaimReward'
import BlogFollowModel from '../models/blogFollow'
import {
  EVENT_COMMENT_REWARD,
  EVENT_FOLLOW_REWARD,
  EVENT_LIKE_REWARD,
  EVENT_SHARE_REWARD,
  EVENT_VIEW_REWARD,
  CONDITION_COMMENT_REWARD,
  CONDITION_FOLLOW_REWARD,
  CONDITION_LIKE_REWARD,
  CONDITION_SHARE_REWARD,
  CONDITION_VIEW_REWARD,
  EVENT_LIKE_NAME,
  EVENT_COMMENT_NAME,
  EVENT_FOLLOW_NAME,
  EVENT_SHARE_NAME,
  EVENT_VIEW_NAME, STATUSTBLOGS
} from "../consts/blog"
import BlogEventRewardModel from '../models/blogEventReward'
import { batchCreateEvent } from "../helpers/contract/blog"
import { validateBlog } from "../helpers/validateFunctionError"
import { COUNT_CHAR_CONDITION } from "../consts/blog"
import {
  loggerErrorService,
} from '../middlewares/log'
import mongoose from "mongoose"

const ObjectId = mongoose.Types.ObjectId

const blogLikeReward = async (blogDetail) => {
  try {
    //Get total blog's like
    const getBlogLike = await BlogLikeModel.aggregate([
      {
        $match: {
          blog: ObjectId(blogDetail._id)
        }
      },
      {
        $project: {
          "total": {
            "$size": "$profile"
          }
        }
      }
    ])
    if (getBlogLike.length > 0) {
      const blogType = blogDetail.statusBlog

      //Check type
      if (!CONDITION_LIKE_REWARD[blogType]) {
        return
      }

      //Find milestone.
      const totalAccess = getBlogLike[0].total
      if (totalAccess >= CONDITION_LIKE_REWARD[blogType].everyAccess) {
        const maxLike = Math.floor(totalAccess / CONDITION_LIKE_REWARD[blogType].everyAccess)
        const date = new Date()
        for (let indexLike = 0; indexLike < maxLike; indexLike++) {
          const totalLike = (indexLike + 1) * CONDITION_LIKE_REWARD[blogType].everyAccess
          const eventName = `${EVENT_LIKE_NAME}-${blogType.toUpperCase()}-${totalLike}`
          // Find eventreward by name.
          let foundEventReward = await BlogEventRewardModel.findOne({
            eventName: eventName
          }).select({ _id: 1 }).lean()

          //Create if not exist.
          if (!foundEventReward) {
            foundEventReward = new BlogEventRewardModel({
              eventName: eventName,
              type: EVENT_LIKE_NAME,
              statusBlog: blogType,
              amount: totalLike,
              rewardAmount: EVENT_LIKE_REWARD * CONDITION_LIKE_REWARD[blogType].multiply,
              createdAt: date,
              updatedAt: date
            })
            await foundEventReward.save()
          }
          //find claim reward.
          const foundClaimReward = await BlogClaimRewardModel.aggregate([
            {
              $match: {
                blog: ObjectId(blogDetail._id)
              }
            },
            {
              "$lookup":
              {
                "from": "blogeventrewards",
                "localField": "blogEventReward",
                "foreignField": "_id",
                "as": "blogEventReward"
              }
            },
            { "$unwind": { "path": "$blogEventReward", "preserveNullAndEmptyArrays": true } },
            {
              $match: {
                'blogEventReward.amount': {
                  $gte: totalLike
                },
                'blogEventReward.type': EVENT_LIKE_NAME
              }
            }
          ])

          //create if not exist.
          if (foundClaimReward.length == 0) {
            const newClaimReward = new BlogClaimRewardModel({
              blog: blogDetail._id,
              blogEventReward: foundEventReward._id,
              type: EVENT_LIKE_NAME,
              statusClaim: false,
              createdAt: date,
              updatedAt: date,
            })
            await newClaimReward.save()
          }
        }
      }
    }
  } catch (error: any) {
    loggerErrorService(`BlogId: ${blogDetail._id} Error:` + (error.message ? error.message : error), "EVENT_BLOG_LIKE_REWARD")
    throw error
  }
}

const blogShareReward = async (blogDetail) => {
  try {
    //Get total block share
    const getBlogShare = await BlogShareModel.aggregate([
      {
        $match: {
          blog: ObjectId(blogDetail._id)
        }
      },
      {
        $project: {
          "total": {
            "$size": "$ipAddress"
          }
        }
      }, {
        $group: { _id: null, totalShare: { $sum: '$total' } }
      }
    ])
    if (getBlogShare.length > 0) {
      const blogType = blogDetail.statusBlog
      if (!CONDITION_SHARE_REWARD[blogType]) {
        return
      }
      //Check milestone
      const totalAccess = getBlogShare[0].totalShare
      if (totalAccess >= CONDITION_SHARE_REWARD[blogType].everyAccess) {
        const maxShare = Math.floor(totalAccess / CONDITION_SHARE_REWARD[blogType].everyAccess)
        const date = new Date()
        for (let indexShare = 0; indexShare < maxShare; indexShare++) {
          const totalShare = (indexShare + 1) * CONDITION_SHARE_REWARD[blogType].everyAccess
          const eventName = `${EVENT_SHARE_NAME}-${blogType.toUpperCase()}-${totalShare}`
          //Check event reward
          let foundEventReward = await BlogEventRewardModel.findOne({
            eventName: eventName
          }).select({ _id: 1 }).lean()
          //Create if not exist
          if (!foundEventReward) {
            foundEventReward = new BlogEventRewardModel({
              eventName: eventName,
              statusBlog: blogType,
              amount: totalShare,
              type: EVENT_SHARE_NAME,
              rewardAmount: EVENT_SHARE_REWARD * CONDITION_SHARE_REWARD[blogType].multiply,
              createdAt: date,
              updatedAt: date
            })
            await foundEventReward.save()
          }
          //Check claim reward
          const foundClaimReward = await BlogClaimRewardModel.aggregate([
            {
              $match: {
                blog: ObjectId(blogDetail._id)
              }
            },
            {
              "$lookup":
              {
                "from": "blogeventrewards",
                "localField": "blogEventReward",
                "foreignField": "_id",
                "as": "blogEventReward"
              }
            },
            { "$unwind": { "path": "$blogEventReward", "preserveNullAndEmptyArrays": true } },
            {
              $match: {
                'blogEventReward.amount': {
                  $gte: totalShare
                },
                'blogEventReward.type': EVENT_SHARE_NAME
              }
            }
          ])
          //Create if not exist
          if (foundClaimReward.length == 0) {
            const newClaimReward = new BlogClaimRewardModel({
              blog: blogDetail._id,
              blogEventReward: foundEventReward._id,
              type: EVENT_SHARE_NAME,
              statusClaim: false,
              createdAt: date,
              updatedAt: date,
            })
            await newClaimReward.save()
          }
        }
      }
    }
  } catch (error: any) {
    loggerErrorService(`BlogId: ${blogDetail._id} Error:` + (error.message ? error.message : error), "EVENT_BLOG_SHARE_REWARD")
    throw error
  }
}

const blogCommentReward = async (blogDetail) => {
  try {
    //Get total block's comment
    const getBlogComment = await BlogCommentModel.countDocuments(
      {
        blog: blogDetail._id,
        active: true
      }
    )
    const blogType = blogDetail.statusBlog

    if (!CONDITION_COMMENT_REWARD[blogType]) {
      return
    }
    //Check milestone
    const totalAccess = getBlogComment
    if (totalAccess >= CONDITION_COMMENT_REWARD[blogType].everyAccess) {
      const maxComment = Math.floor(totalAccess / CONDITION_COMMENT_REWARD[blogType].everyAccess)
      const date = new Date()
      for (let indexComment = 0; indexComment < maxComment; indexComment++) {
        const totalComment = (indexComment + 1) * CONDITION_COMMENT_REWARD[blogType].everyAccess
        const eventName = `${EVENT_COMMENT_NAME}-${blogType.toUpperCase()}-${totalComment}`

        //Find event reward
        let foundEventReward = await BlogEventRewardModel.findOne({
          eventName: eventName
        }).select({ _id: 1 }).lean()

        if (!foundEventReward) {
          foundEventReward = new BlogEventRewardModel({
            eventName: eventName,
            type: EVENT_COMMENT_NAME,
            statusBlog: blogType,
            amount: totalComment,
            rewardAmount: EVENT_COMMENT_REWARD * CONDITION_COMMENT_REWARD[blogType].multiply,
            createdAt: date,
            updatedAt: date
          })
          await foundEventReward.save()
        }
        //Find claim reward.
        const foundClaimReward = await BlogClaimRewardModel.aggregate([
          {
            $match: {
              blog: ObjectId(blogDetail._id)
            }
          },
          {
            "$lookup":
            {
              "from": "blogeventrewards",
              "localField": "blogEventReward",
              "foreignField": "_id",
              "as": "blogEventReward"
            }
          },
          { "$unwind": { "path": "$blogEventReward", "preserveNullAndEmptyArrays": true } },
          {
            $match: {
              'blogEventReward.amount': {
                $gte: totalComment
              },
              'blogEventReward.type': EVENT_COMMENT_NAME
            }
          }
        ])

        if (foundClaimReward.length == 0) {
          const newClaimReward = new BlogClaimRewardModel({
            blog: blogDetail._id,
            blogEventReward: foundEventReward._id,
            type: EVENT_COMMENT_NAME,
            statusClaim: false,
            createdAt: date,
            updatedAt: date,
          })
          await newClaimReward.save()
        }
      }
    }
  } catch (error: any) {
    loggerErrorService(`BlogId: ${blogDetail._id} Error:` + (error.message ? error.message : error), "EVENT_BLOG_COMMENT_REWARD")
    throw error
  }
}

const blogFollowReward = async (profileId) => {
  try {
    //Get total blog's follower
    const getFollower = await BlogFollowModel.countDocuments(
      {
        profileOwnerBlog: profileId
      }
    )
    // default as normal
    const blogType = "Normal"
    if (!CONDITION_FOLLOW_REWARD[blogType]) {
      return
    }
    // check milestone.
    const totalAccess = getFollower
    if (totalAccess >= CONDITION_FOLLOW_REWARD[blogType].everyAccess) {
      const maxFollow = Math.floor(totalAccess / CONDITION_FOLLOW_REWARD[blogType].everyAccess)
      const date = new Date()
      for (let indexFollow = 0; indexFollow < maxFollow; indexFollow++) {
        const totalFollow = (indexFollow + 1) * CONDITION_FOLLOW_REWARD[blogType].everyAccess
        const eventName = `${EVENT_FOLLOW_NAME}-${blogType.toUpperCase()}-${totalFollow}`

        let foundEventReward = await BlogEventRewardModel.findOne({
          eventName: eventName
        }).select({ _id: 1 }).lean()

        //Create event if not exist.
        if (!foundEventReward) {
          foundEventReward = new BlogEventRewardModel({
            eventName: eventName,
            type: EVENT_FOLLOW_NAME,
            statusBlog: blogType,
            amount: totalFollow,
            rewardAmount: EVENT_FOLLOW_REWARD * CONDITION_FOLLOW_REWARD[blogType].multiply,
            createdAt: date,
            updatedAt: date
          })
          await foundEventReward.save()
        }
        //Check if already claim.
        const foundClaimReward = await BlogClaimRewardModel.aggregate([
          {
            $match: {
              follow: ObjectId(profileId)
            }
          },
          {
            "$lookup":
            {
              "from": "blogeventrewards",
              "localField": "blogEventReward",
              "foreignField": "_id",
              "as": "blogEventReward"
            }
          },
          { "$unwind": { "path": "$blogEventReward", "preserveNullAndEmptyArrays": true } },
          {
            $match: {
              'blogEventReward.amount': {
                $gte: totalFollow
              },
              'blogEventReward.type': EVENT_FOLLOW_NAME
            }
          }
        ])

        //Create if not exist.
        if (foundClaimReward.length == 0) {
          const newClaimReward = new BlogClaimRewardModel({
            follow: profileId,
            blogEventReward: foundEventReward._id,
            type: EVENT_FOLLOW_NAME,
            statusClaim: false,
            createdAt: date,
            updatedAt: date,
          })
          await newClaimReward.save()
        }
      }
    }
  } catch (error: any) {
    loggerErrorService(`ProfileId: ${profileId} Error:` + (error.message ? error.message : error), "EVENT_BLOG_FOLLOW_REWARD")
    throw error
  }
}

const blogViewReward = async (blogDetail) => {
  try {
    const blogType = blogDetail.statusBlog
    if (!CONDITION_VIEW_REWARD[blogType]) {
      return
    }
    // check milestone.
    const totalAccess = blogDetail.view
    if (totalAccess >= CONDITION_VIEW_REWARD[blogType].everyAccess) {
      const maxView = Math.floor(totalAccess / CONDITION_VIEW_REWARD[blogType].everyAccess)
      const date = new Date()
      for (let indexView = 0; indexView < maxView; indexView++) {
        const totalView = (indexView + 1) * CONDITION_VIEW_REWARD[blogType].everyAccess
        const eventName = `${EVENT_VIEW_NAME}-${blogType.toUpperCase()}-${totalView}`

        //Find event reward.
        let foundEventReward = await BlogEventRewardModel.findOne({
          eventName: eventName
        }).select({ _id: 1 }).lean()

        //Create if not exist.
        if (!foundEventReward) {
          foundEventReward = new BlogEventRewardModel({
            eventName: eventName,
            type: EVENT_VIEW_NAME,
            statusBlog: blogType,
            amount: totalView,
            rewardAmount: EVENT_VIEW_REWARD * CONDITION_VIEW_REWARD[blogType].multiply,
            createdAt: date,
            updatedAt: date
          })
          await foundEventReward.save()
        }
        //Find claim reward.
        const foundClaimReward = await BlogClaimRewardModel.aggregate([
          {
            $match: {
              blog: ObjectId(blogDetail._id)
            }
          },
          {
            "$lookup":
            {
              "from": "blogeventrewards",
              "localField": "blogEventReward",
              "foreignField": "_id",
              "as": "blogEventReward"
            }
          },
          { "$unwind": { "path": "$blogEventReward", "preserveNullAndEmptyArrays": true } },
          {
            $match: {
              'blogEventReward.amount': {
                $gte: totalView
              },
              'blogEventReward.type': EVENT_VIEW_NAME
            }
          }
        ])

        //Create if not exist.
        if (foundClaimReward.length == 0) {
          const newClaimReward = new BlogClaimRewardModel({
            blog: blogDetail._id,
            blogEventReward: foundEventReward._id,
            type: EVENT_VIEW_NAME,
            statusClaim: false,
            createdAt: date,
            updatedAt: date,
          })
          await newClaimReward.save()
        }
      }
    }
  } catch (error: any) {
    loggerErrorService(`BlogId: ${blogDetail._id} Error:` + (error.message ? error.message : error), "EVENT_BLOG_VIEW_REWARD")
    throw error
  }
}

const updateEventOnSmartContract = async () => {
  try {
    const date = new Date().getTime()
    const eventNotOnSmartContract = await BlogEventRewardModel.find({
      isOnSmartContract: false
    })
      .select({
        eventName: 1,
        rewardAmount: 1
      })
      .lean()

    if (eventNotOnSmartContract.length == 0) {
      return
    }
    //Blog Event
    let result: any = null
    if (process.env.BLOGING_ADDRESS !== '') {
      result = await batchCreateEvent(eventNotOnSmartContract)
      if (result) {
        if (result.status !== true) {
          await validateBlog(result.message)
        }
      } else {
        throw `Smart contract ERROR!`
      }
    }
    await BlogEventRewardModel.updateMany({
      _id: { $in: eventNotOnSmartContract.map(event => event._id) }
    }, {
      isOnSmartContract: true,
      transactionHash: result.transactionHash || null,
      updatedAt: date
    })

  } catch (error: any) {
    loggerErrorService("Error:" + (error.message ? error.message : error), "UPDATE_EVENT_ON_SMARTCONTRACT")
    throw error
  }
}

const jobCheckBlogReward = async () => {
  try {
    const blogData = await BlogModel.find({ active: true }).select({ statusBlog: 1, view: 1, countChar: 1 }).lean()
    for (let i = 0; i < blogData.length; i++) {
      if (blogData[i].countChar > COUNT_CHAR_CONDITION) {
        //Like
        await blogLikeReward(blogData[i])
        //Share
        await blogShareReward(blogData[i])
        //Comment
        await blogCommentReward(blogData[i])
        // View
        await blogViewReward(blogData[i])
      }
    }
    //follow
    const getUniqueBlogOwner = await BlogModel.find({ active: true }).distinct('profile').lean()
    for (let i = 0; i < getUniqueBlogOwner.length; i++) {
      await blogFollowReward(getUniqueBlogOwner[i].toString())
    }

    //update event on smartcontract
    await updateEventOnSmartContract()
    return true
  }
  catch (error: any) {
    loggerErrorService("Error:" + (error.message ? error.message : error), "JOB_CHECK_BLOG_REWARD")
    return false
  }
}

export {
  jobCheckBlogReward,
  updateEventOnSmartContract
}