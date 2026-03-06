import ProfileModel from "../../models/profile"
import BlogFollowModel from "../../models/blogFollow"
import {
  IFollowBlog,
  IFollowBlogList
} from "../../types/blogFollow"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const blogFollow = async (data: IFollowBlog) => {
  try {
    // Get profile data
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    const dateTime = new Date().getTime()
    if (!profileData) {
      throw `User with public address is not found`
    }

    const profileOwnerData = await ProfileModel.findOne({ _id: ObjectId(data.profileId.toString()) }).lean()
    if (!profileOwnerData) {
      throw `profileId is not found`
    }

    // Find blog follow data
    let blogFollowData: any
    blogFollowData = await BlogFollowModel.findOne({ profile: profileData._id }).lean()

    let statusFollow = false
    // If follow data not exist create new follow data
    if (!blogFollowData) {
      blogFollowData = new BlogFollowModel({
        profile: profileData._id,
        profileOwnerBlog: data.profileId,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await blogFollowData.save()
      statusFollow = true
    }
    // If follow data exist update follow data
    else {
      const checkFollow = await BlogFollowModel.findOne({ profile: profileData._id, profileOwnerBlog: data.profileId }).lean()
      // Follow
      if (checkFollow) {
        blogFollowData = await BlogFollowModel.findOneAndUpdate({
          profile: profileData._id
        }, {
          $pull: {
            profileOwnerBlog: data.profileId
          },
          updatedAt: dateTime
        }, {
          new: true
        })
      }
      // Unfollow
      else {
        blogFollowData = await BlogFollowModel.findOneAndUpdate({
          profile: profileData._id
        }, {
          $push: {
            profileOwnerBlog: data.profileId
          },
          updatedAt: dateTime
        }, {
          new: true
        })
        statusFollow = true
      }
    }

    return {
      data: {
        blogId: data.profileId,
        statusFollow: statusFollow,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const blogFollowList = async (data: IFollowBlogList) => {
  try {
    // Get profile data
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }

    // Declear variable
    const blogFollowData = await BlogFollowModel.findOne({ profile: profileData._id }).lean()
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = blogFollowData ? blogFollowData.profileOwnerBlog.length : 0

    // Find following author data 
    const result = await BlogFollowModel.findOne({
      profile: profileData._id
    }).populate({
      path: 'profileOwnerBlog',
      select: 'name image',
      options: {
        limit: limit,
        skip: skip
      }
    })

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result && result.profileOwnerBlog.length > 0 ? result.profileOwnerBlog : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  blogFollow,
  blogFollowList
}