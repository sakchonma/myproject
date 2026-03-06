import {
  ICreateDonate,
  IGetDonateDetail
} from "../../types/blogDonate"
import BlogDonateModel from "../../models/blogDonate"
import BlogModel from "../../models/blog"
import { findProfileByAddress } from "../../helpers/profile"

const createDonate = async (data: ICreateDonate) => {
  try {
    // check profile by address
    const profileInfo = await findProfileByAddress(data.address)

    // check blog by blog id
    const getBlog = await BlogModel.findOne({
      _id: data.blogId,
      active: true
    }).lean()
    if (!getBlog) {
      throw `This blog could not be found.`
    }

    // check amount > 0
    if (data.amount <= 0) {
      throw `Can't donate because the amount of donations is less than or equal to zero`
    }

    // save data donate to database table BlogDonate
    const dateTime = new Date().getTime()
    const saveBlogDonate = new BlogDonateModel({
      profile: profileInfo._id,
      blog: data.blogId,
      amount: data.amount,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await saveBlogDonate.save()

    return {
      data: {
        amount: data.amount,
        id: saveBlogDonate._id,
        createdAt: dateTime,
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getDonateDetail = async (data: IGetDonateDetail) => {
  try {
    // check profile by address
    const profileInfo = await findProfileByAddress(data.address)
    const donateInfo = await BlogDonateModel.findOne({
      _id: data.blogDonateId,
      profile: profileInfo._id.toString()
    }).select({
      __v: 0,
    }).lean()
    if (!donateInfo) {
      throw `This blog donate could not be found.`
    }
    return {
      data: donateInfo
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createDonate,
  getDonateDetail
}
