import BlogTransferModel from "../../models/blogTransfer"
import BlogModel from "../../models/blog"
import ProfileModel from "../../models/profile"
import { getUserBlogPaidStatusList } from "../../helpers/contract/blog"

import {
  ICreateBlogTransfer,
  IUpdateBlogTransfer
} from "../../types/blogTransfer"

import { STATUSTRANSFER } from "../../consts/blogtransfer"

const createBlogTransfer = async (data: ICreateBlogTransfer) => {
  try {

    const profileData = await ProfileModel.findOne({
      address: data.address
    })
      .select({
        _id: 1,
        role: 1,
        address: 1,
        image: 1,
        name: 1,
        email: 1
      })

    if (!profileData) {
      throw `User with public address is not found`
    }
    const blogData = await BlogModel.findOne({
      _id: data.blogId
    })
      .select({
        _id: 1,
        proflie: 1,
        isPaidType: 1,
        blogPrice: 1
      })
      .populate({
        path: 'profile',
        select: '_id role address image name email'
      })

    if (!blogData) {
      throw `Blog is not found`
    }
    if (!blogData.isPaidType) {
      throw `This blog is free`
    }

    if (blogData.blogPrice !== data.amountUPO) {
      throw `Price is wrong.`
    }

    const blogTransferData = await BlogTransferModel.findOne({
      blog: data.blogId,
      seller: blogData.profile._id,
      buyer: profileData._id
    })
    if (blogTransferData) {
      throw `You had already bought this blog`
    }

    const newBlogTransfer: any = new BlogTransferModel({
      seller: blogData.profile,
      buyer: profileData._id,
      amountUPO: data.amountUPO,
      blog: blogData._id,
      purchasedAt: new Date().getTime(),

    })
    await newBlogTransfer.save()

    return {
      data: {
        _id: newBlogTransfer._id,
        seller: blogData.profile,
        buyer: profileData,
        amountUPO: newBlogTransfer.amountUPO,
        blog: newBlogTransfer.blog,
        purchasedAt: newBlogTransfer.purchasedAt,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateBlogTransfer = async (data: IUpdateBlogTransfer) => {
  try {

    const profileData = await ProfileModel.findOne({
      address: data.address
    })
      .select({
        _id: 1,
        role: 1,
        address: 1,
        image: 1,
        name: 1,
        email: 1
      })

    if (!profileData) {
      throw `User with public address is not found`
    }
    const blogData = await BlogModel.findOne({
      _id: data.blogId
    })
      .select({
        _id: 1,
        proflie: 1,
        isPaidType: 1,
        blogContractId: 1
      })
      .populate({
        path: 'profile',
        select: '_id role address image name email'
      })

    if (!blogData) {
      throw `Blog is not found`
    }
    if (!blogData.isPaidType) {
      throw `This blog is free`
    }

    if (!STATUSTRANSFER.includes(data.status)) {
      throw `Status is invalid`
    }

    let paidStatus = data.status
    if (data.status === STATUSTRANSFER[2]) {
      if (!data.txHash) {
        throw `txHash is invalid`
      }

      paidStatus = STATUSTRANSFER[0]
      const resultContract: any = await getUserBlogPaidStatusList(data.address, [blogData.blogContractId])
      if (resultContract.length > 0) {
        if (resultContract[0]) {
          paidStatus = STATUSTRANSFER[2]
        } else {
          paidStatus = STATUSTRANSFER[1]
        }
      } else {
        throw `Smart contract ERROR!`
      }
    }

    const blogTransferData = await BlogTransferModel.findOneAndUpdate({
      blog: data.blogId,
      seller: blogData.profile._id,
      buyer: profileData._id
    }, {
      status: paidStatus,
      txHash: data.txHash,
      updatedAt: new Date()
    }, { new: true })

    return {
      data: {
        _id: blogTransferData._id,
        seller: blogTransferData.seller,
        buyer: blogTransferData.buyer,
        blog: blogTransferData.blog,
        status: blogTransferData.status
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createBlogTransfer,
  updateBlogTransfer
}