import {
  ISeoMetaTagDetail
} from "../../types/seoMetaTag"
import mongoose from "mongoose"
import {prepareQuery} from "../../helpers/query"
import PageModel from "../../models/page"
const ObjectId = mongoose.Types.ObjectId

const detailSeoMetaTag = async (data: ISeoMetaTagDetail) => {
  try {
    const result = await PageModel.findOne({
      url: data.url
    }).select({
      _id: 1,
      name: 1,
      url: 1,
      type: 1,
      active: 1,
      seoMetaTag: 1,
      createdAt: {$toLong: "$createdAt"},
      updatedAt: {$toLong: "$updatedAt"},
    }).populate({
      path: 'seoMetaTag',
      select: 'titleTag metaDescription keyword metaRobots altImage'
    }).lean()

    return {
      data: result? result : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  detailSeoMetaTag
}
