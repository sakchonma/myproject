import {
  IUpdateStatusBlog,
  IListOwnerBlog,
  IQueryOwnerBlog,
  IUpdateBlog,
  IDeleteBlog,
  IBanBlog,
  IHighlightBlog
} from "../../../types/blogTemp"
import BlogTempModel from "../../../models/blogTemp"
import ProfileModel from "../../../models/profile"
import {
  checkApprove,
  checkSortList,
  checkStatusApproveArray,
  checkStatusBlog
} from "../../../utils/blog/blogTemp"
import {
  NAME_BLOG,
  STATUSAPPROVE
} from "../../../consts/blog"
import BlogModel from "../../../models/blog"
import { loggerHistoryBlog } from "../../../middlewares/log"
import { prepareQuery } from "../../../helpers/query"
import { sendMailApproveBlogTemp } from "../../../helpers/mailTemple"
import mongoose from "mongoose"
import PageModel from "../../../models/page"
import TagModel from "../../../models/tag"
import { getTags } from "../../../utils/admin/seo/seoMetaTag"
import SeoMetaTagModel from "../../../models/seoMetaTag"
const ObjectId = mongoose.Types.ObjectId

const updateStatusBlog = async (data: IUpdateStatusBlog) => {
  try {
    const blogTempInfo = await BlogTempModel.findById(data.blogTemp)
    if (!blogTempInfo) {
      throw `Blog not found.`
    }
    const profileInfo = await ProfileModel.findById(blogTempInfo.profile)

    if (!await checkApprove(data.status)) {
      throw `statusApprove is wrong`
    }
    if (!await checkStatusBlog(data.statusBlog)) {
      throw `status Blog is wrong`
    }
    const dateTime = new Date().getTime()
    let tempUpdate: any = {
      statusApprove: data.status,
      updatedAt: dateTime,
    }

    if (
      blogTempInfo.blog &&
      blogTempInfo.statusApprove === STATUSAPPROVE[1] &&
      blogTempInfo.isDelete === true
    ) {
      await BlogModel.findOneAndUpdate({
        _id: blogTempInfo.blog
      }, {
        title: blogTempInfo.title,
        body: blogTempInfo.body,
        type: blogTempInfo.type,
        active: false,
        isDelete: false,
        countChar: blogTempInfo.countChar,
        profile: blogTempInfo.profile,
        blogTemp: blogTempInfo._id,
        tag: blogTempInfo.tag,
        image: blogTempInfo.image,
        shortDescription: blogTempInfo.shortDescription,
        statusBlog: data.statusBlog,
        shortBody: blogTempInfo.shortBody ? blogTempInfo.shortBody : null,
        isPaidType: blogTempInfo.isPaidType,
        blogPrice: blogTempInfo.blogPrice,
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
    }

    if (
      data.status == STATUSAPPROVE[3] &&
      blogTempInfo.isDelete != true
    ) {
      if (blogTempInfo.blog) {
        await BlogModel.findOneAndUpdate({
          _id: blogTempInfo.blog
        }, {
          title: blogTempInfo.title,
          body: blogTempInfo.body,
          type: blogTempInfo.type,
          active: blogTempInfo.active,
          countChar: blogTempInfo.countChar,
          profile: blogTempInfo.profile,
          blogTemp: blogTempInfo._id,
          tag: blogTempInfo.tag,
          image: blogTempInfo.image,
          shortDescription: blogTempInfo.shortDescription,
          statusBlog: data.statusBlog,
          shortBody: blogTempInfo.shortBody ? blogTempInfo.shortBody : null,
          isPaidType: blogTempInfo.isPaidType,
          blogPrice: blogTempInfo.blogPrice,
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })
      } else {
        const blogId = new ObjectId()
        const newBlog = new BlogModel({
          _id: blogId,
          title: blogTempInfo.title,
          body: blogTempInfo.body,
          type: blogTempInfo.type,
          active: blogTempInfo.active,
          countChar: blogTempInfo.countChar,
          profile: blogTempInfo.profile,
          blogTemp: blogTempInfo._id,
          tag: blogTempInfo.tag,
          image: blogTempInfo.image,
          shortDescription: blogTempInfo.shortDescription,
          statusBlog: data.statusBlog,
          shortBody: blogTempInfo.shortBody ? blogTempInfo.shortBody : null,
          isPaidType: blogTempInfo.isPaidType,
          blogPrice: blogTempInfo.blogPrice,
          view: 0,
          createdAt: dateTime,
          updatedAt: dateTime,
        })

        await newBlog.save()
        tempUpdate = {
          ...tempUpdate,
          blog: newBlog._id
        }
      }
      await sendMailApproveBlogTemp(
        "Blog",
        profileInfo.email,
        null
      )
    }
    const temp = await BlogTempModel.findOneAndUpdate({
      _id: data.blogTemp
    }, {
      ...tempUpdate
    }, {
      returnOriginal: false
    }).lean()

    await loggerHistoryBlog({
      profile: blogTempInfo.profile,
      blogTemp: data.blogTemp,
      action: 'admin checked',
      status: data.status,
      event: 'blog',
      text: data.text,
      statusBlog: data.statusBlog
    })
    if (temp.blog) {
      const findTags = await TagModel.find({ '_id': [...temp.tag] })
      const tags = getTags(findTags)
      const profileInfo = await ProfileModel.findById(temp.profile)
      profileInfo.name = profileInfo.name.toLowerCase()
      const pageInfo = await PageModel.findOne({
        name: NAME_BLOG + '_' + '@' + profileInfo.name + '_' + temp.blog.toString()
      })
      if (!pageInfo) {
        const seo = new SeoMetaTagModel({
          titleTag: temp.title,
          metaDescription: temp.shortDescription,
          keyword: tags + ', ' + temp.title,
          metaRobots: 'index',
          createdAt: dateTime,
          updatedAt: dateTime
        })
        const seoSave = await seo.save()
        const page = new PageModel({
          seoMetaTag: seoSave._id,
          name: NAME_BLOG + '_' + '@' + profileInfo.name + '_' + temp.blog.toString(),
          url: '/' + NAME_BLOG + '/' + '@' + profileInfo.name + '/' + temp.blog.toString(),
          type: 'auto',
          active: true,
          createdAt: dateTime,
          updatedAt: dateTime
        })
        await page.save()

      } else {
        await SeoMetaTagModel.findOneAndUpdate({
          _id: pageInfo.seoMetaTag
        }, {
          titleTag: temp.title,
          metaDescription: temp.shortDescription,
          keyword: tags + ', ' + temp.title,
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })

        await PageModel.findOneAndUpdate({
          _id: pageInfo._id
        }, {
          name: NAME_BLOG + '_' + '@' + profileInfo.name + '_' + temp.blog.toString(),
          url: '/' + NAME_BLOG + '/' + '@' + profileInfo.name + '/' + temp.blog.toString(),
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })
      }
    }

    return {
      data: {
        blogTemp: temp._id,
        blog: temp.blog ? temp.blog : null,
        status: temp.statusApprove,
        updatedAt: temp.updatedAt.getTime()
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailBlogTemp = async (blogTempId: string) => {
  try {
    const result: any = await BlogTempModel
      .findOne({
        _id: ObjectId(blogTempId)
      })
      .populate({
        path: 'profile',
        select: 'address image name',
      })
      .populate({
        path: 'tag',
        select: 'name',
      })
      .populate({
        path: 'blog',
        select: 'active isBan statusBlog shortBody isPaidType',
      }).lean()
    if (!result) {
      throw `BlogTemp is not found`
    }

    return {
      data: {
        _id: result._id,
        title: result.title,
        body: result.body,
        type: result.type,
        tag: result.tag,
        statusApprove: result.statusApprove,
        countChar: result.countChar,
        image: result.image,
        shortDescription: result.shortDescription,
        statusBlog: result.statusBlog,
        createdAt: new Date(result.createdAt).getTime(),
        profile: result.profile,
        blog: result.blog,
        isHighlight: result.isHighlight
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listBlogTemp = async (data: IListOwnerBlog) => {
  try {
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }

    let query: IQueryOwnerBlog = {}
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
      query.title = { '$regex': await prepareQuery(data.title), '$options': 'i' }
    }

    if (
      data &&
      data.shortDescription
    ) {
      query.shortDescription = { '$regex': await prepareQuery(data.shortDescription), '$options': 'i' }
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
    const result = await BlogTempModel
      .find(query)
      .populate({
        path: 'profile',
        select: 'address image name',
      })
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .select({
        _id: 1,
        title: 1,
        type: 1,
        active: 1,
        countChar: 1,
        tag: 1,
        image: 1,
        shortDescription: 1,
        createdAt: { $toLong: "$createdAt" },
        isHighlight: 1,
        statusApprove: 1,
        shortBody: {
          $ifNull: ["$shortBody", null]
        },
        isPaidType: {
          $ifNull: ["$isPaidType", false]
        }
      })
      .populate({
        path: 'blog',
        select: 'active isBan',
      })
      .lean()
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

const updateBlogTemp = async (data: IUpdateBlog) => {
  try {
    const dateTime = new Date().getTime()
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }
    const checkBlogTemp = await BlogTempModel.findOne({ _id: data.blogTempId })
    if (!checkBlogTemp) {
      throw `blogTemp is not found`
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
      updatedAt: dateTime
    }, {
      new: true
    })

    await loggerHistoryBlog({
      profile: resultUpdate.profile,
      blogTemp: resultUpdate._id,
      action: 'admin update',
      status: STATUSAPPROVE[1],
      event: 'blog',
      text: 'Admin Update'
    })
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
        updatedAt: new Date(resultUpdate.updatedAt).getTime()
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteBlogTemp = async (data: IDeleteBlog) => {
  try {
    const checkBlogTemp = await BlogTempModel.findOne({ _id: data.blogTempId })
    if (!checkBlogTemp) {
      throw `BlogTemp is not found`
    }
    const dateTime = new Date().getTime()

    if (checkBlogTemp.blog) {
      const updateBlogTemp = await BlogTempModel
        .findOneAndUpdate({
          _id: data.blogTempId
        }, {
          isDelete: true,
          active: false,
          updatedAt: dateTime
        }, {
          new: true
        })

      await BlogModel.findOneAndUpdate({
        _id: updateBlogTemp.blog
      }, {
        isDelete: true,
        active: false,
        updatedAt: dateTime
      })
    } else {
      await BlogTempModel.deleteOne({ _id: data.blogTempId })
    }

    await loggerHistoryBlog({
      profile: checkBlogTemp.profile,
      blogTemp: checkBlogTemp._id,
      action: 'admin delete',
      status: 'Delete',
      event: 'blog',
      text: 'Admin Delete'
    })
    return {
      data: {
        _id: checkBlogTemp._id,
        isDelete: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const banBlogTemp = async (data: IBanBlog) => {
  try {
    const checkBlogTemp = await BlogTempModel.findOne({ _id: data.blogTempId })
    if (!checkBlogTemp) {
      throw `BlogTemp is not found`
    }
    const dateTime = new Date().getTime()

    const updateBlogTemp = await BlogTempModel
      .findOneAndUpdate({
        _id: data.blogTempId
      }, {
        isBan: data.isBan,
        updatedAt: dateTime
      }, {
        new: true
      })

    const updateIsBan = await BlogTempModel.findOneAndUpdate({
      _id: updateBlogTemp.blog
    }, {
      isBan: data.isBan,
      updatedAt: dateTime
    })

    await loggerHistoryBlog({
      profile: updateIsBan.profile,
      blogTemp: updateIsBan._id,
      action: 'admin ban blog',
      status: 'Ban',
      event: 'blog',
      text: 'Admin Ban Blog'
    })
    return {
      data: {
        _id: updateBlogTemp._id,
        isBan: updateBlogTemp.isBan
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const highlightBlogTemp = async (data: IHighlightBlog) => {
  try {
    const checkBlogTemp = await BlogTempModel.findOne({ _id: data.blogTempId })
    if (!checkBlogTemp) {
      throw `BlogTemp is not found`
    }
    const dateTime = new Date().getTime()
    const setHighlight = checkBlogTemp.isHighlight ? false : true

    const updateBlogTemp = await BlogTempModel
      .findOneAndUpdate({
        _id: data.blogTempId
      }, {
        isHighlight: setHighlight,
        updatedAt: dateTime
      }, {
        new: true
      })
    await BlogModel
      .findOneAndUpdate({
        _id: checkBlogTemp.blog
      }, {
        isHighlight: setHighlight,
        updatedAt: dateTime
      })

    return {
      data: {
        _id: updateBlogTemp._id,
        isHighligt: updateBlogTemp.isHighlight
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  updateStatusBlog,
  detailBlogTemp,
  listBlogTemp,
  updateBlogTemp,
  deleteBlogTemp,
  banBlogTemp,
  highlightBlogTemp
}