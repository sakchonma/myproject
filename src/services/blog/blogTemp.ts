import BlogTempModel from "../../models/blogTemp"
import ProfileModel from "../../models/profile"
import BlogDonateModel from "../../models/blogDonate"
import BlogClaimRewardModel from "../../models/blogClaimReward"
import ClaimTransactionModel from "../../models/claimTransaction"
import TagModel from "../../models/tag"
import {
  BLOG_EVENT,
  CREATE_TAG_PER_BLOG,
  STATUSAPPROVE,
  DONATION_FEE,
  BLOG_CLAIM_EVENT,
} from "../../consts/blog"
import { FEATURE, PERMISSIONSTATUS } from "../../consts/permission"
import {
  checkApprove,
  checkSortList,
  checkStatusApproveArray,
} from "../../utils/blog/blogTemp"
import {
  checkPermissionByFeature,
  GetAllOwnerIdByFeature
} from "../../utils/permission"
import {
  ICreateBlog,
  IUpdateBlog,
  IDeleteBlog,
  IDetailBlog,
  IListOwnerBlog,
  IQueryOwnerBlog,
  IListDonateBlog,
  IClaimBlogTempReward,
  IListRewardBlog,
  IClaimFollowReward,
  IGetFollowReward,
  IListRepresentativeBlog,
  IListMyEditor,
  IListMyEditorBlog,
  IListMyOwner,
  IListMyOwnerBlog
} from "../../types/blogTemp"
import { prepareQuery } from "../../helpers/query"
import { batchClaimBlogEventReward, batchClaimBlogOwnerEventReward, claimBlogDonation } from "../../helpers/contract/blog"
import { validateBlog } from "../../helpers/validateFunctionError"
import mongoose from "mongoose"
import { loggerHistoryBlog } from "../../middlewares/log"
import {
  loggerErrorService,
  loggerInfoServiceNoDiscord
} from '../../middlewares/log'
import BlogModel from "../../models/blog"
import PermissionModel from "../../models/permission"
const ObjectId = mongoose.Types.ObjectId

const createBlogTemp = async (data: ICreateBlog) => {
  try {
    let setProfile
    const profileData = await ProfileModel.findOne({
      address: data.address
    })
      .select({ _id: 1 })
      .lean()
    if (!profileData) {
      throw `User with public address is not found`
    } else {
      setProfile = profileData._id
    }
    if (data.isPaidType && data.blogPrice <= 0) {
      throw `Blog price must be greater than zero`
    }
    let representative = null
    if (data.userAccount) {
      const profileTheAccount = await ProfileModel.findOne({
        address: data.userAccount
      })
        .select({ _id: 1 })
        .lean()
      if (!profileTheAccount) {
        throw `User with public address is not found`
      }
      const findPermission = await PermissionModel.find({
        profile: profileTheAccount._id,
        representative: profileData._id
      })
      if (!findPermission) {
        throw `You do not have permission.`
      }
      setProfile = profileTheAccount._id
      representative = profileData._id
    }

    const dateTime = new Date().getTime()
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }
    const totalTags = (data.newTag ? data.newTag.length : 0) + (data.tag ? data.tag.length : 0)
    if (totalTags < 3) {
      throw `Blog requires at least three tags`
    }

    const newBlogId = new ObjectId()
    let newTag = []
    if (data.newTag) {
      if (data.newTag.length > CREATE_TAG_PER_BLOG) {
        throw `You can create ${CREATE_TAG_PER_BLOG} tags per blog.`
      }
      // Create new tag
      for (let i = 0; i < data.newTag.length; i++) {
        const duplicateTag = await TagModel.findOne({
          name: { $regex: new RegExp(`^${data.newTag[i]}$`), $options: 'i' }
        }).lean()
        // check name duplicate
        if (duplicateTag) {
          //use _id from tag found
          newTag.push(duplicateTag._id)
        } else {
          //create new tag
          const saveTag = new TagModel({
            name: data.newTag[i],
            active: true,
            profile: profileData._id,
            createdByBlogTemp: newBlogId,
            createdAt: dateTime,
            updatedAt: dateTime,
          })
          await saveTag.save()
          newTag.push(saveTag._id)
        }
      }
    }
    const newBlog: any = new BlogTempModel({
      _id: newBlogId,
      profile: setProfile,
      title: data.title,
      body: data.body,
      type: data.type,
      active: data.active,
      countChar: data.countChar,
      statusApprove: data.statusApprove,
      tag: [...data.tag, ...newTag],
      image: data.image,
      shortDescription: data.shortDescription,
      representative: representative,
      shortBody: data.shortBody ? data.shortBody : null,
      isPaidType: data.isPaidType,
      blogPrice: !data.isPaidType ? 0 : data.blogPrice,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newBlog.save()

    await loggerHistoryBlog({
      profile: profileData._id,
      blogTemp: newBlog._id,
      action: 'create',
      status: STATUSAPPROVE[0],
      event: 'blog',
      text: 'User Create'
    })

    loggerInfoServiceNoDiscord(
      'CREATE BLOGTEMP SUCCESS',
      'BLOG'
    )

    return {
      data: {
        _id: newBlog._id,
        profile: {
          _id: profileData._id,
          role: profileData.role,
          address: profileData.address,
          image: profileData.image,
          name: profileData.name,
        },
        title: data.title,
        body: data.body,
        type: data.type,
        active: data.active,
        countChar: data.countChar,
        statusApprove: data.statusApprove,
        tag: newBlog.tag,
        image: data.image,
        shortDescription: data.shortDescription,
        shortBody: data.shortBody ? data.shortBody : null,
        isPaidType: data.isPaidType ? data.isPaidType : false,
        blogPrice: data.blogPrice,
        createdAt: new Date(newBlog.createdAt).getTime(),
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateBlogTemp = async (data: IUpdateBlog) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }
    const checkBlogTemp = await BlogTempModel.findOne({ _id: data.blogTempId })
    if (!checkBlogTemp) {
      throw `blogTemp is not found`
    }
    if (data.isPaidType && data.blogPrice <= 0) {
      throw `Blog price must be greater than zero`
    }
    let ownerProfile = null
    if (checkBlogTemp.profile.toString() !== profileData._id.toString()) {
      const permission = await checkPermissionByFeature(profileData._id, checkBlogTemp.profile, 'Blog')
      if (!permission) {
        throw `You do not have permission.`
      }
      if (data.userAccount) {
        ownerProfile = await ProfileModel.findOne({
          address: data.userAccount
        }).lean()
        if (!ownerProfile) {
          throw `userAccount address is not found`
        }
      }
    }

    const totalTags = data.tag ? data.tag.length : 0
    if (totalTags < 3) {
      throw `Blog requires at least three tags`
    }
    const resultUpdate: any = await BlogTempModel.findOneAndUpdate({
      _id: data.blogTempId
    }, {
      title: data.title,
      body: data.body,
      type: data.type,
      countChar: data.countChar,
      statusApprove: data.statusApprove,
      tag: data.tag,
      image: data.image,
      shortDescription: data.shortDescription,
      shortBody: data.shortBody ? data.shortBody : checkBlogTemp.shortBody,
      isPaidType: data.isPaidType,
      blogPrice: data.blogPrice,
      editedBy: profileData._id,
      profile: ownerProfile ? ownerProfile._id : checkBlogTemp.profile,
      updatedAt: dateTime
    }, {
      new: true
    })
    if (resultUpdate.isDelete === true && data.statusApprove === STATUSAPPROVE[1]) {
      await loggerHistoryBlog({
        profile: profileData._id,
        blogTemp: resultUpdate._id,
        action: 'update',
        status: STATUSAPPROVE[1],
        event: 'blog',
        text: 'User recovery delete'
      })
    } else {
      await loggerHistoryBlog({
        profile: profileData._id,
        blogTemp: resultUpdate._id,
        action: 'update',
        status: STATUSAPPROVE[1],
        event: 'blog',
        text: 'User Update'
      })
    }
    return {
      data: {
        _id: resultUpdate._id,
        title: data.title,
        body: data.body,
        type: data.type,
        countChar: data.countChar,
        statusApprove: data.statusApprove,
        tag: data.tag,
        image: data.image,
        shortDescription: data.shortDescription,
        editedBy: resultUpdate.editedBy,
        profile: resultUpdate.profile,
        shortBody: data.shortBody ? data.shortBody : checkBlogTemp.shortBody,
        isPaidType: data.isPaidType,
        blogPrice: data.blogPrice,
        updatedAt: new Date(resultUpdate.updatedAt).getTime()
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteBlogTemp = async (data: IDeleteBlog) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }
    const dataBlogTemp = await BlogTempModel.findOne({
      _id: data.blogTempId
    })

    if (dataBlogTemp.profile.toString() !== profileData._id.toString()) {
      const permission = await checkPermissionByFeature(profileData._id, dataBlogTemp.profile, 'Blog')
      if (!permission) {
        throw `You do not have permission.`
      }
    }

    if (!dataBlogTemp) {
      throw `BlogTemp is not found`
    }
    if (dataBlogTemp.blog) {
      await BlogModel.findOneAndUpdate({
        _id: dataBlogTemp.blog
      }, {
        isDelete: true,
        active: false
      }, { new: true })
      await BlogTempModel.findOneAndUpdate({
        _id: data.blogTempId
      }, {
        isDelete: true,
        active: false
      }, { new: true })
    } else {
      await BlogTempModel.deleteOne({ _id: data.blogTempId })
    }

    return {
      data: {
        blogTempId: data.blogTempId,
        isDelete: true,
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailBlogTemp = async (data: IDetailBlog) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `Profile is not found`
    }
    const profileIdForQuery = profileData ? profileData._id : ""
    const result = await BlogTempModel.aggregate([
      {
        $match: { _id: ObjectId(data.blogTempId.toString()) }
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
          "from": "blogs",
          "localField": "blog",
          "foreignField": "_id",
          "pipeline": [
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
            },
            {
              "$unwind": { "path": "$bloglike", "preserveNullAndEmptyArrays": true },
            },
            {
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
                      totalShare: { $sum: { $size: "$ipAddress" } }
                    }
                  },
                ],
                "as": "blogshare"
              },
            },
            {
              "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true }
            },
            {
              "$lookup":
              {
                "from": "blogfollows",
                "let": { profile_id: '$profile' },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $in: ["$$profile_id", "$profileOwnerBlog"]
                      }
                    }
                  },
                  {
                    $count: "totalFollow"
                  }
                ],
                "as": "blogfollow"
              },
            },
            {
              "$unwind": { "path": "$blogfollow", "preserveNullAndEmptyArrays": true }
            }
          ],
          "as": "blog"
        },
      },
      { "$unwind": { "path": "$blog", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 1,
          title: 1,
          body: 1,
          type: 1,
          active: 1,
          statusApprove: 1,
          countChar: 1,
          tag: {
            _id: 1,
            name: 1
          },
          image: 1,
          shortDescription: 1,
          isHighlight: 1,
          isDelete: 1,
          isBan: 1,
          blogPrice: 1,
          editedBy: {
            $ifNull: ["$editedBy", null]
          },
          shortBody: {
            $ifNull: ["$shortBody", null]
          },
          isPaidType: {
            $ifNull: ["$isPaidType", false]
          },
          createdAt: { $toLong: "$createdAt" },
          blog: {
            _id: { $ifNull: ["$blog._id", ""] },
            shortDescription: { $ifNull: ["$blog.shortDescription", ""] },
            title: { $ifNull: ["$blog.title", ""] },
            totalDonate: {
              $ifNull: ["$blog.blogdonate.totalDonate", 0]
            },
            totalEventReward: {
              $ifNull: ["$blog.blogreward.totalRewardAmount", 0]
            },
            isLike: {
              $ifNull: ["$blog.bloglike.isLike", false]
            },
            totalLike: {
              $ifNull: ["$blog.bloglike.size", 0]
            },
            isDislike: {
              $ifNull: ["$blog.blogdislike.isDislike", false]
            },
            totalDislike: {
              $ifNull: ["$blog.blogdislike.size", 0]
            },
            totalComment: {
              $ifNull: ["$blog.blogcomment.totalComment", 0]
            },
            totalShare: {
              $ifNull: ["$blog.blogshare.totalShare", 0]
            },
            totalFollow: {
              $ifNull: ["$blog.blogfollow.totalFollow", 0]
            },
            totalView: "$blog.view",
            active: { $ifNull: ["$blog.active", false] },
            isBan: { $ifNull: ["$blog.isBan", false] },
            statusBlog: { $ifNull: ["$blog.statusBlog", ""] },
            isHighlight: { $ifNull: ["$blog.isHighlight", false] },
            isDelete: { $ifNull: ["$blog.isDelete", false] },
          },
          profile: {
            _id: "$profile._id",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      }
    ])

    if (result.length == 0) {
      throw `BlogTemp is not found`
    }

    return {
      data: result[0]
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listBlogTemp = async (data: IListOwnerBlog) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }
    let query: IQueryOwnerBlog = {}
    query.profile = profileData._id

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : '-createdAt'
    if (
      data &&
      data.statusApprove
    ) {
      const statusApprove = data.statusApprove.replace(/ /g, '').split(',')
      const arrayApprove = data.statusApprove.split(',')
      if (!await checkStatusApproveArray(arrayApprove)) {
        throw `StatusApprove is wrong`
      }
      query.statusApprove = { $in: statusApprove }
    }

    if (
      data &&
      data.title
    ) {
      query.$or = [{
        title: { '$regex': await prepareQuery(data.title), '$options': 'i' }
      }, {
        shortDescription: { '$regex': await prepareQuery(data.title), '$options': 'i' }
      }]
    }

    if (
      data &&
      data.type
    ) {
      const types = data.type.replace(/ /g, '').split(',')
      query.type = { $in: types }
    }

    const limit = data.limit ? data.limit : 0;
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await BlogTempModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await BlogTempModel.aggregate([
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
        $sort: sort
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        "$lookup":
        {
          "from": "blogs",
          "localField": "blog",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "blogdonates",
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
                    "$group": {
                      _id: "$blog",
                      totalUnclaimDonate: { $sum: "$amount" },
                    }
                  }
                ],
                "as": "blogunclaimdonate"
              },
            },
            { "$unwind": { "path": "$blogunclaimdonate", "preserveNullAndEmptyArrays": true } },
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
                "localField": "_id",
                "foreignField": "blog",
                "pipeline": [
                  {
                    $project: {
                      "totalLike": {
                        "$size": "$profile"
                      }
                    }
                  }
                ],
                "as": "bloglike"
              },
            },
            { "$unwind": { "path": "$bloglike", "preserveNullAndEmptyArrays": true } },
            {
              "$lookup":
              {
                "from": "blogdislikes",
                "localField": "_id",
                "foreignField": "blog",
                "pipeline": [
                  {
                    $project: {
                      "totalDisLike": {
                        "$size": "$profile"
                      }
                    }
                  }
                ],
                "as": "blogdislike"
              },
            },
            { "$unwind": { "path": "$blogdislike", "preserveNullAndEmptyArrays": true } },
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
                      totalShare: { $sum: { $size: "$ipAddress" } }
                    }
                  },
                ],
                "as": "blogshare"
              },
            },
            {
              "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true }
            },
            {
              "$lookup":
              {
                "from": "blogfollows",
                "let": { profile_id: '$profile' },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $in: ["$$profile_id", "$profileOwnerBlog"]
                      }
                    }
                  },
                  {
                    $count: "totalFollow"
                  }
                ],
                "as": "blogfollow"
              },
            },
            {
              "$unwind": { "path": "$blogfollow", "preserveNullAndEmptyArrays": true }
            }
          ],
          "as": "blog"
        },
      },
      { "$unwind": { "path": "$blog", "preserveNullAndEmptyArrays": true } },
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
          isHighlight: 1,
          isDelete: 1,
          isBan: 1,
          blogPrice: 1,
          createdAt: { $toLong: "$createdAt" },
          editedBy: {
            $ifNull: ["$editedBy", null]
          },
          shortBody: {
            $ifNull: ["$shortBody", null]
          },
          isPaidType: {
            $ifNull: ["$isPaidType", false]
          },
          blog: {
            _id: "$blog._id",
            title: "$blog.title",
            totalUnclaimDonate: {
              $ifNull: ["$blog.blogunclaimdonate.totalUnclaimDonate", 0]
            },
            totalDonate: {
              $ifNull: ["$blog.blogdonate.totalDonate", 0]
            },
            totalUnclaimEventReward: {
              $ifNull: ["$blog.blogunclaimreward.totalUnclaimRewardAmount", 0]
            },
            totalEventReward: {
              $ifNull: ["$blog.blogreward.totalRewardAmount", 0]
            },
            totalLike: {
              $ifNull: ["$blog.bloglike.totalLike", 0]
            },
            totalDisLike: {
              $ifNull: ["$blog.blogdislike.totalDisLike", 0]
            },
            totalComment: {
              $ifNull: ["$blog.blogcomment.totalComment", 0]
            },
            totalShare: {
              $ifNull: ["$blog.blogshare.totalShare", 0]
            },
            totalFollow: {
              $ifNull: ["$blog.blogfollow.totalFollow", 0]
            },
            totalView: "$blog.view",
            active: { $ifNull: ["$blog.active", false] },
            isBan: { $ifNull: ["$blog.isBan", false] },
            statusBlog: { $ifNull: ["$blog.statusBlog", ""] },
            isHighlight: { $ifNull: ["$blog.isHighlight", false] },
            isDelete: { $ifNull: ["$blog.isDelete", false] },
            isPublish: { $ifNull: ["$blog.isPublish", false] },
            blogContractId: "$blog.blogContractId",
          },
          profile: {
            _id: "$profile._id",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      }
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

const listDonateBlogTemp = async (data: IListDonateBlog) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    const checkBlogTemp = await BlogTempModel.findOne({ _id: data.blogTempId, profile: profileData._id })
    if (!checkBlogTemp) {
      throw `BlogTemp is not found`
    }

    const result = await BlogDonateModel.aggregate(
      [
        {
          $match: {
            blog: ObjectId(checkBlogTemp.blog.toString())
          }
        },
        {
          $group:
          {
            _id: "$profile",
            sumAmount: { $sum: "$amount" }
          }
        },
        {
          $project:
          {
            _id: 0,
            profile: "$_id",
            sumAmount: "$sumAmount"
          }
        }
      ]
    )

    return { data: result }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listRewardBlogTemp = async (data: IListRewardBlog) => {
  try {
    // Check profile data
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    // Check blog temp data
    const checkBlogTemp = await BlogTempModel.findOne({ _id: data.blogTempId, profile: profileData._id })
    if (!checkBlogTemp) {
      throw `BlogTemp is not found`
    }
    // Check blog data in blogTemp
    if (!checkBlogTemp.blog) {
      throw `BlogTemp is not approved yet`
    }
    // Get event reward by blog id and claimStatus: false
    const rewardEvent = await BlogClaimRewardModel.aggregate(
      [
        {
          $match: {
            blog: ObjectId(checkBlogTemp.blog.toString()),
            claimStatus: false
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
            _id: "$type",
            totalRewardAmount: { $sum: "$blogeventreward.rewardAmount" }
          }
        },
        {
          $project:
          {
            _id: 0,
            type: "$_id",
            totalRewardAmount: "$totalRewardAmount"
          }
        }
      ]
    )
    // Get donate reward by blog id
    const rewardDonate = await BlogDonateModel.aggregate(
      [
        {
          $match: {
            blog: ObjectId(checkBlogTemp.blog.toString()),
            claimStatus: false
          }
        },
        {
          $group:
          {
            _id: "$blog",
            totalDonate: { $sum: "$amount" }
          }
        },
        {
          $project:
          {
            _id: 0,
            totalDonate: "$totalDonate"
          }
        }
      ]
    )
    // Merge event and donate reward
    if (rewardDonate.length > 0) { rewardEvent.push({ type: 'DONATE', totalRewardAmount: rewardDonate[0].totalDonate }) }
    // Add missing type to result
    BLOG_EVENT.forEach(blogEvent => {
      if (!rewardEvent.some(rewardEvent => rewardEvent['type'] === blogEvent)) {
        rewardEvent.push({ type: blogEvent, totalRewardAmount: 0 })
      }
    });
    // Sort result by BLOG_EVENT
    rewardEvent.sort(function (a, b) {
      return BLOG_EVENT.indexOf(a.type) - BLOG_EVENT.indexOf(b.type);
    });
    // Sum total reward
    const sumTotal = rewardEvent.map(rewardEvent => rewardEvent.totalRewardAmount).reduce((prev, curr) => prev + curr, 0);
    const result = { totalReward: sumTotal, rewardEvent: rewardEvent }

    return { data: result }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const claimBlogTempReward = async (data: IClaimBlogTempReward) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    const checkBlogTemp = await BlogTempModel.findOne({ _id: data.blogTempId, profile: profileData._id }).select({ blog: 1 })
    if (!checkBlogTemp) {
      throw `BlogTemp is not found`
    } else if (!checkBlogTemp.blog) {
      throw `Blog is not found`
    }
    const date = new Date().getTime()
    let totalClaimReward = 0
    let donateAmount = 0
    const foundClaimReward = await BlogClaimRewardModel.aggregate([
      {
        $match: {
          blog: ObjectId(checkBlogTemp.blog.toString()),
          claimStatus: false
        }
      }, {
        "$lookup":
        {
          "from": "blogeventrewards",
          "localField": "blogEventReward",
          "foreignField": "_id",
          "as": "blogEventReward"
        }
      },
      {
        "$unwind": {
          "path": "$blogEventReward",
          "preserveNullAndEmptyArrays": true
        }
      },
      {
        $group: {
          _id: null,
          eventId: { $push: "$_id" },
          eventName: { $push: "$blogEventReward.eventName" },
          total: { $sum: "$blogEventReward.rewardAmount" }
        }
      },
    ])
    if (foundClaimReward.length > 0) {

      totalClaimReward = foundClaimReward[0].total
      let transactionHash = null

      if (process.env.BLOGING_ADDRESS !== '') {
        const claimReward: any = await batchClaimBlogEventReward(
          (checkBlogTemp.blog).toString(),
          foundClaimReward[0].eventName
        )
        if (!claimReward) {
          throw `Smart contract ERROR!`
        }

        if (claimReward.status !== true) {
          await validateBlog(claimReward.message)
        }
        transactionHash = claimReward.transactionHash
      }

      await BlogClaimRewardModel.updateMany({
        _id: {
          $in: foundClaimReward[0].eventId
        }
      }, {
        claimStatus: true,
        updatedAt: date
      })

      const newClaim = new ClaimTransactionModel({
        profile: profileData._id,
        blogClaimReward: foundClaimReward[0].eventId,
        blogClaimDonate: [],
        amount: totalClaimReward,
        claimAmount: totalClaimReward,
        type: BLOG_CLAIM_EVENT[0],
        fee: 0,
        transactionHash: transactionHash,
        createdAt: date,
        updatedAt: date
      })

      await newClaim.save()
    }

    const getDonate = await BlogDonateModel.aggregate([
      {
        $match: {
          blog: ObjectId(checkBlogTemp.blog.toString()),
          claimStatus: false
        }
      },
      {
        $group: {
          _id: null,
          donateId: { $push: "$_id" },
          total: { $sum: "$amount" }
        }
      }
    ])
    if (getDonate.length > 0) {
      let transactionHash = null
      const claimWithFee = getDonate[0].total * ((100 - DONATION_FEE) / 100)
      const fee = getDonate[0].total * (DONATION_FEE / 100)

      if (process.env.BLOGING_ADDRESS !== '') {
        const claimDonate: any = await claimBlogDonation(
          (checkBlogTemp.blog).toString(),
          claimWithFee,
          fee
        )
        if (!claimDonate) {
          throw `Smart contract ERROR!`
        }

        if (claimDonate.status !== true) {
          await validateBlog(claimDonate.message)
        }
        transactionHash = claimDonate.transactionHash
      }
      donateAmount = claimWithFee

      await BlogDonateModel.updateMany({
        _id: {
          $in: getDonate[0].donateId
        },
      },
        {
          claimStatus: true,
          updatedAt: date
        })

      const newClaim = new ClaimTransactionModel({
        profile: profileData._id,
        blogClaimReward: [],
        blogClaimDonate: getDonate[0].donateId,
        amount: getDonate[0].total,
        claimAmount: claimWithFee,
        type: BLOG_CLAIM_EVENT[1],
        fee: fee,
        transactionHash: transactionHash,
        createdAt: date,
        updatedAt: date
      })
      await newClaim.save()
    }

    loggerInfoServiceNoDiscord(
      'CLAIM REWARD SUCCESS' + ' ADDRESS: ' + data.address,
      'BLOG'
    )

    return {
      data: {
        total: totalClaimReward + donateAmount
      }
    }
  } catch (error: any) {
    loggerErrorService('BLOG CLAIM REWARD ERROR: ' + error, 'BLOG')
    throw error.message ? error.message : error
  }
}

const claimFollowReward = async (data: IClaimFollowReward) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const date = new Date().getTime()
    let totalClaimReward = 0
    const foundFollowClaimReward = await BlogClaimRewardModel.aggregate([
      {
        $match: {
          follow: ObjectId(profileData._id.toString()),
          claimStatus: false
        }
      }, {
        "$lookup":
        {
          "from": "blogeventrewards",
          "localField": "blogEventReward",
          "foreignField": "_id",
          "as": "blogEventReward"
        }
      },
      {
        "$unwind": {
          "path": "$blogEventReward",
          "preserveNullAndEmptyArrays": true
        }
      },
      {
        $group: {
          _id: null,
          eventId: { $push: "$_id" },
          eventName: { $push: "$blogEventReward.eventName" },
          total: { $sum: "$blogEventReward.rewardAmount" }
        }
      },
    ])
    if (foundFollowClaimReward.length > 0) {

      totalClaimReward = foundFollowClaimReward[0].total
      let transactionHash = null

      if (process.env.BLOGING_ADDRESS !== '') {
        const claimReward: any = await batchClaimBlogOwnerEventReward(
          data.address.toString(),
          foundFollowClaimReward[0].eventName
        )
        if (!claimReward) {
          throw `Smart contract ERROR!`
        }

        if (claimReward.status !== true) {
          await validateBlog(claimReward.message)
        }
        transactionHash = claimReward.transactionHash
      }

      await BlogClaimRewardModel.updateMany({
        _id: {
          $in: foundFollowClaimReward[0].eventId
        }
      }, {
        claimStatus: true,
        updatedAt: date
      })

      const newClaim = new ClaimTransactionModel({
        profile: profileData._id,
        blogClaimReward: foundFollowClaimReward[0].eventId,
        blogClaimDonate: [],
        amount: totalClaimReward,
        claimAmount: totalClaimReward,
        type: BLOG_CLAIM_EVENT[2],
        fee: 0,
        transactionHash: transactionHash,
        createdAt: date,
        updatedAt: date
      })

      await newClaim.save()

    }

    loggerInfoServiceNoDiscord(
      'CLAIM FOLLOW SUCCESS' + ' ADDRESS: ' + data.address,
      'BLOG'
    )

    return {
      data: {
        total: totalClaimReward
      }
    }
  } catch (error: any) {
    loggerErrorService('BLOG CLAIM FOLLOW ERROR: ' + error, 'BLOG')
    throw error.message ? error.message : error
  }
}

const getFollowReward = async (data: IGetFollowReward) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const foundFollowClaimReward = await BlogClaimRewardModel.aggregate([
      {
        $match: {
          follow: ObjectId(profileData._id.toString()),
          claimStatus: false
        }
      }, {
        "$lookup":
        {
          "from": "blogeventrewards",
          "localField": "blogEventReward",
          "foreignField": "_id",
          "as": "blogEventReward"
        }
      },
      {
        "$unwind": {
          "path": "$blogEventReward",
          "preserveNullAndEmptyArrays": true
        }
      },
      {
        $group: {
          _id: null,
          eventId: { $push: "$_id" },
          totalReward: { $sum: "$blogEventReward.rewardAmount" }
        }
      },
    ])
    return {
      data: {
        totalReward: foundFollowClaimReward.length > 0 ? foundFollowClaimReward[0].totalReward : 0
      }
    }
  } catch (error: any) {
    loggerErrorService('BLOG CLAIM FOLLOW ERROR: ' + error, 'BLOG')
    throw error.message ? error.message : error
  }
}

const listBlogTempForRepresentative = async (data: IListRepresentativeBlog) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }

    const arrayOwnerId = await GetAllOwnerIdByFeature(profileData._id, FEATURE[0])

    let query: any = {}
    query.profile = { $in: arrayOwnerId }

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : '-createdAt'
    if (
      data &&
      data.statusApprove
    ) {
      const statusApprove = data.statusApprove.replace(/ /g, '').split(',')
      const arrayApprove = data.statusApprove.split(',')
      if (!await checkStatusApproveArray(arrayApprove)) {
        throw `StatusApprove is wrong`
      }
      query.statusApprove = { $in: statusApprove }
    }

    if (
      data &&
      data.title
    ) {
      query.$or = [{
        title: { '$regex': await prepareQuery(data.title), '$options': 'i' }
      }, {
        shortDescription: { '$regex': await prepareQuery(data.title), '$options': 'i' }
      }]
    }

    if (
      data &&
      data.type
    ) {
      const types = data.type.replace(/ /g, '').split(',')
      query.type = { $in: types }
    }

    const limit = data.limit ? data.limit : 0;
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await BlogTempModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await BlogTempModel.aggregate([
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
        $sort: sort
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        "$lookup":
        {
          "from": "blogs",
          "localField": "blog",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "blogdonates",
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
                    "$group": {
                      _id: "$blog",
                      totalUnclaimDonate: { $sum: "$amount" },
                    }
                  }
                ],
                "as": "blogunclaimdonate"
              },
            },
            { "$unwind": { "path": "$blogunclaimdonate", "preserveNullAndEmptyArrays": true } },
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
                "localField": "_id",
                "foreignField": "blog",
                "pipeline": [
                  {
                    $project: {
                      "totalLike": {
                        "$size": "$profile"
                      }
                    }
                  }
                ],
                "as": "bloglike"
              },
            },
            { "$unwind": { "path": "$bloglike", "preserveNullAndEmptyArrays": true } },
            {
              "$lookup":
              {
                "from": "blogdislikes",
                "localField": "_id",
                "foreignField": "blog",
                "pipeline": [
                  {
                    $project: {
                      "totalDisLike": {
                        "$size": "$profile"
                      }
                    }
                  }
                ],
                "as": "blogdislike"
              },
            },
            { "$unwind": { "path": "$blogdislike", "preserveNullAndEmptyArrays": true } }
          ],
          "as": "blog"
        },
      },
      { "$unwind": { "path": "$blog", "preserveNullAndEmptyArrays": true } },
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
          createdAt: { $toLong: "$createdAt" },
          blog: {
            _id: "$blog._id",
            title: "$blog.title",
            totalUnclaimDonate: {
              $ifNull: ["$blog.blogunclaimdonate.totalUnclaimDonate", 0]
            },
            totalDonate: {
              $ifNull: ["$blog.blogdonate.totalDonate", 0]
            },
            totalUnclaimEventReward: {
              $ifNull: ["$blog.blogunclaimreward.totalUnclaimRewardAmount", 0]
            },
            totalEventReward: {
              $ifNull: ["$blog.blogreward.totalRewardAmount", 0]
            },
            totalLike: {
              $ifNull: ["$blog.bloglike.totalLike", 0]
            },
            totalDisLike: {
              $ifNull: ["$blog.blogdislike.totalDisLike", 0]
            },
            totalComment: {
              $ifNull: ["$blog.blogcomment.totalComment", 0]
            }
          },
          profile: {
            _id: "$profile._id",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      }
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

const listMyEditor = async (data: IListMyEditor) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    let query: any = {}
    let searchQuery: any = {
      name: data.editorNameOrEmail ? { '$regex': await prepareQuery(data.editorNameOrEmail), '$options': 'i' } : { '$regex': await prepareQuery(''), '$options': 'i' },
      email: data.editorNameOrEmail ? { '$regex': await prepareQuery(data.editorNameOrEmail), '$options': 'i' } : { '$regex': await prepareQuery(''), '$options': 'i' },
    }

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }

    query.profile = profileData._id
    query.feature = FEATURE[0]
    query.status = PERMISSIONSTATUS[2]

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const result = await PermissionModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "blogtemps",
          "let": { profile_id: '$profile', representative_id: '$representative' },
          "pipeline": [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$profile", "$$profile_id"] },
                    { $eq: ["$representative", "$$representative_id"] }
                  ]
                }
              }
            },
            {
              $count: "totalBlogTemp"
            }
          ],
          "as": "blogtemp"
        },
      },
      { "$unwind": { "path": "$blogtemp", "preserveNullAndEmptyArrays": true } },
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
          "from": "profiles",
          "localField": "representative",
          "foreignField": "_id",
          "as": "representative"
        },
      },
      { "$unwind": { "path": "$representative", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          $or: [
            { "representative.name": searchQuery.name },
            { "representative.email": searchQuery.email },
          ]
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
          feature: 1,
          status: 1,
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
            email: "$profile.email",
          },
          representative: {
            _id: "$representative._id",
            role: "$representative.role",
            address: "$representative.address",
            image: "$representative.image",
            name: "$representative.name",
            email: "$representative.email",
          },
          totalBlogTemp: { $ifNull: ["$blogtemp.totalBlogTemp", 0] }
        }
      }
    ])

    return {
      count: result.length,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMyEditorBlogTemp = async (data: IListMyEditorBlog) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }
    const checkPermission = await checkPermissionByFeature(data.representativeId, profileData._id, FEATURE[0])
    if (!checkPermission) {
      throw `You do not have permission.`
    }
    let query: IQueryOwnerBlog = {}
    query.profile = profileData._id
    query.representative = ObjectId(data.representativeId)

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : '-createdAt'

    const limit = data.limit ? data.limit : 0;
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await BlogTempModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await BlogTempModel.aggregate([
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
        $sort: sort
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        "$lookup":
        {
          "from": "blogs",
          "localField": "blog",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "blogdonates",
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
                    "$group": {
                      _id: "$blog",
                      totalUnclaimDonate: { $sum: "$amount" },
                    }
                  }
                ],
                "as": "blogunclaimdonate"
              },
            },
            { "$unwind": { "path": "$blogunclaimdonate", "preserveNullAndEmptyArrays": true } },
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
                "localField": "_id",
                "foreignField": "blog",
                "pipeline": [
                  {
                    $project: {
                      "totalLike": {
                        "$size": "$profile"
                      }
                    }
                  }
                ],
                "as": "bloglike"
              },
            },
            { "$unwind": { "path": "$bloglike", "preserveNullAndEmptyArrays": true } },
            {
              "$lookup":
              {
                "from": "blogdislikes",
                "localField": "_id",
                "foreignField": "blog",
                "pipeline": [
                  {
                    $project: {
                      "totalDisLike": {
                        "$size": "$profile"
                      }
                    }
                  }
                ],
                "as": "blogdislike"
              },
            },
            { "$unwind": { "path": "$blogdislike", "preserveNullAndEmptyArrays": true } },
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
                      totalShare: { $sum: { $size: "$ipAddress" } }
                    }
                  },
                ],
                "as": "blogshare"
              },
            },
            {
              "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true }
            },
            {
              "$lookup":
              {
                "from": "blogfollows",
                "let": { profile_id: '$profile' },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $in: ["$$profile_id", "$profileOwnerBlog"]
                      }
                    }
                  },
                  {
                    $count: "totalFollow"
                  }
                ],
                "as": "blogfollow"
              },
            },
            {
              "$unwind": { "path": "$blogfollow", "preserveNullAndEmptyArrays": true }
            }
          ],
          "as": "blog"
        },
      },
      { "$unwind": { "path": "$blog", "preserveNullAndEmptyArrays": true } },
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
          isHighlight: 1,
          isDelete: 1,
          isBan: 1,
          createdAt: { $toLong: "$createdAt" },
          editedBy: {
            $ifNull: ["$editedBy", null]
          },
          representative: 1,
          blog: {
            _id: "$blog._id",
            title: "$blog.title",
            totalUnclaimDonate: {
              $ifNull: ["$blog.blogunclaimdonate.totalUnclaimDonate", 0]
            },
            totalDonate: {
              $ifNull: ["$blog.blogdonate.totalDonate", 0]
            },
            totalUnclaimEventReward: {
              $ifNull: ["$blog.blogunclaimreward.totalUnclaimRewardAmount", 0]
            },
            totalEventReward: {
              $ifNull: ["$blog.blogreward.totalRewardAmount", 0]
            },
            totalLike: {
              $ifNull: ["$blog.bloglike.totalLike", 0]
            },
            totalDisLike: {
              $ifNull: ["$blog.blogdislike.totalDisLike", 0]
            },
            totalComment: {
              $ifNull: ["$blog.blogcomment.totalComment", 0]
            },
            totalShare: {
              $ifNull: ["$blog.blogshare.totalShare", 0]
            },
            totalFollow: {
              $ifNull: ["$blog.blogfollow.totalFollow", 0]
            },
            totalView: "$blog.view",
            active: { $ifNull: ["$blog.active", false] },
            isBan: { $ifNull: ["$blog.isBan", false] },
            statusBlog: { $ifNull: ["$blog.statusBlog", ""] },
            isHighlight: { $ifNull: ["$blog.isHighlight", false] },
            isDelete: { $ifNull: ["$blog.isDelete", false] },
            isPublish: { $ifNull: ["$blog.isPublish", false] },
            blogContractId: "$blog.blogContractId",
          },
          profile: {
            _id: "$profile._id",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      }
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

const listMyOwner = async (data: IListMyOwner) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    let query: any = {}
    let searchQuery: any = {
      name: data.ownerNameOrEmail ? { '$regex': await prepareQuery(data.ownerNameOrEmail), '$options': 'i' } : { '$regex': await prepareQuery(''), '$options': 'i' },
      email: data.ownerNameOrEmail ? { '$regex': await prepareQuery(data.ownerNameOrEmail), '$options': 'i' } : { '$regex': await prepareQuery(''), '$options': 'i' },
    }

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }

    query.representative = profileData._id
    query.feature = FEATURE[0]
    query.status = PERMISSIONSTATUS[2]

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const result = await PermissionModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "blogtemps",
          "let": { profile_id: '$profile', representative_id: '$representative' },
          "pipeline": [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$profile", "$$profile_id"] },
                    { $eq: ["$representative", "$$representative_id"] }
                  ]
                }
              }
            },
            {
              $count: "totalBlogTemp"
            }
          ],
          "as": "blogtemp"
        },
      },
      { "$unwind": { "path": "$blogtemp", "preserveNullAndEmptyArrays": true } },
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
          "from": "profiles",
          "localField": "representative",
          "foreignField": "_id",
          "as": "representative"
        },
      },
      { "$unwind": { "path": "$representative", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          $or: [
            { "profile.name": searchQuery.name },
            { "profile.email": searchQuery.email },
          ]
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
          feature: 1,
          status: 1,
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
            email: "$profile.email",
          },
          representative: {
            _id: "$representative._id",
            role: "$representative.role",
            address: "$representative.address",
            image: "$representative.image",
            name: "$representative.name",
            email: "$representative.email",
          },
          totalBlogTemp: { $ifNull: ["$blogtemp.totalBlogTemp", 0] }
        }
      }
    ])

    return {
      count: result.length,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMyOwnerBlogTemp = async (data: IListMyOwnerBlog) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }
    const checkPermission = await checkPermissionByFeature(profileData._id, data.ownerId, FEATURE[0])
    if (!checkPermission) {
      throw `You do not have permission.`
    }
    let query: IQueryOwnerBlog = {}
    query.profile = ObjectId(data.ownerId)
    query.representative = profileData._id

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : '-createdAt'

    const limit = data.limit ? data.limit : 0;
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await BlogTempModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await BlogTempModel.aggregate([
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
        $sort: sort
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        "$lookup":
        {
          "from": "blogs",
          "localField": "blog",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "blogdonates",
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
                    "$group": {
                      _id: "$blog",
                      totalUnclaimDonate: { $sum: "$amount" },
                    }
                  }
                ],
                "as": "blogunclaimdonate"
              },
            },
            { "$unwind": { "path": "$blogunclaimdonate", "preserveNullAndEmptyArrays": true } },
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
                "localField": "_id",
                "foreignField": "blog",
                "pipeline": [
                  {
                    $project: {
                      "totalLike": {
                        "$size": "$profile"
                      }
                    }
                  }
                ],
                "as": "bloglike"
              },
            },
            { "$unwind": { "path": "$bloglike", "preserveNullAndEmptyArrays": true } },
            {
              "$lookup":
              {
                "from": "blogdislikes",
                "localField": "_id",
                "foreignField": "blog",
                "pipeline": [
                  {
                    $project: {
                      "totalDisLike": {
                        "$size": "$profile"
                      }
                    }
                  }
                ],
                "as": "blogdislike"
              },
            },
            { "$unwind": { "path": "$blogdislike", "preserveNullAndEmptyArrays": true } },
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
                      totalShare: { $sum: { $size: "$ipAddress" } }
                    }
                  },
                ],
                "as": "blogshare"
              },
            },
            {
              "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true }
            },
            {
              "$lookup":
              {
                "from": "blogfollows",
                "let": { profile_id: '$profile' },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $in: ["$$profile_id", "$profileOwnerBlog"]
                      }
                    }
                  },
                  {
                    $count: "totalFollow"
                  }
                ],
                "as": "blogfollow"
              },
            },
            {
              "$unwind": { "path": "$blogfollow", "preserveNullAndEmptyArrays": true }
            }
          ],
          "as": "blog"
        },
      },
      { "$unwind": { "path": "$blog", "preserveNullAndEmptyArrays": true } },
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
          isHighlight: 1,
          isDelete: 1,
          isBan: 1,
          createdAt: { $toLong: "$createdAt" },
          editedBy: {
            $ifNull: ["$editedBy", null]
          },
          representative: 1,
          blog: {
            _id: "$blog._id",
            title: "$blog.title",
            totalUnclaimDonate: {
              $ifNull: ["$blog.blogunclaimdonate.totalUnclaimDonate", 0]
            },
            totalDonate: {
              $ifNull: ["$blog.blogdonate.totalDonate", 0]
            },
            totalUnclaimEventReward: {
              $ifNull: ["$blog.blogunclaimreward.totalUnclaimRewardAmount", 0]
            },
            totalEventReward: {
              $ifNull: ["$blog.blogreward.totalRewardAmount", 0]
            },
            totalLike: {
              $ifNull: ["$blog.bloglike.totalLike", 0]
            },
            totalDisLike: {
              $ifNull: ["$blog.blogdislike.totalDisLike", 0]
            },
            totalComment: {
              $ifNull: ["$blog.blogcomment.totalComment", 0]
            },
            totalShare: {
              $ifNull: ["$blog.blogshare.totalShare", 0]
            },
            totalFollow: {
              $ifNull: ["$blog.blogfollow.totalFollow", 0]
            },
            totalView: "$blog.view",
            active: { $ifNull: ["$blog.active", false] },
            isBan: { $ifNull: ["$blog.isBan", false] },
            statusBlog: { $ifNull: ["$blog.statusBlog", ""] },
            isHighlight: { $ifNull: ["$blog.isHighlight", false] },
            isDelete: { $ifNull: ["$blog.isDelete", false] },
            isPublish: { $ifNull: ["$blog.isPublish", false] },
            blogContractId: "$blog.blogContractId",
          },
          profile: {
            _id: "$profile._id",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      }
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

export {
  createBlogTemp,
  updateBlogTemp,
  deleteBlogTemp,
  detailBlogTemp,
  listBlogTemp,
  listDonateBlogTemp,
  claimBlogTempReward,
  listRewardBlogTemp,
  claimFollowReward,
  getFollowReward,
  listBlogTempForRepresentative,
  listMyEditor,
  listMyEditorBlogTemp,
  listMyOwner,
  listMyOwnerBlogTemp
}