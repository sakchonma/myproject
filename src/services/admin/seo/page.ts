import Page from "../../../models/page"
import { IActiveSeoPage, ICreateSeoPage, IListSeoPage, IUpdateSeoPage } from "../../../types/page"
import { checkPageType, setPage } from "../../../utils/admin/seo/page"
import {
  prepareQuery
} from "../../../helpers/query"

const createSeoPage = async (data: ICreateSeoPage) => {
  try {
    const checkPageUrl = await Page.findOne({
      $or: [
        { name: data.name },
        { url: data.url }
      ]
    })
    if (checkPageUrl) {
      throw `page name or url is duplicate`
    }
    if (!checkPageType(data.type)) throw `Page type is wrong`

    const result = await Page.create(data)
    return { data: result }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateSeoPage = async (data: IUpdateSeoPage) => {
  try {
    const checkPage = await Page.findOne({ _id: data.pageId })
    if (!checkPage) {
      throw `Page is not found`
    }

    const checkPageUrl = await Page.findOne({
      _id: { $ne: data.pageId },
      $or: [
        { name: data.name },
        { url: data.url }
      ]
    })
    if (checkPageUrl) {
      throw `page name or url is duplicate`
    }
    if (!checkPageType(data.type)) throw `Page type is wrong`

    const result = await Page.findOneAndUpdate(
      { _id: data.pageId },
      { ...data, pageId: undefined },
      { new: true }
    )
    return { data: result }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteSeoPage = async (pageId: string) => {
  try {
    const page = await Page.findOne({ _id: pageId })

    if (!page) throw `Seo page not found.`

    await Page.deleteOne({ _id: pageId })
    return { data: page }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const activeSeoPage = async (data: IActiveSeoPage) => {
  try {
    const result = await Page.findOneAndUpdate(
      { _id: data.pageId },
      { active: data.active },
      { new: true }
    )
    return { data: result }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listSeoPage = async (data: IListSeoPage) => {
  try {
    const page = data.page ? data.page : 0
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const query: any = {
      type: data.type,
    }

    if (data.name) {
      query.name = { '$regex': await prepareQuery(data.name), '$options': 'i' }
    }

    if (data.active != undefined) {
      query.active = data.active
    }

    for (const key in query) {
      if (typeof query[key] === 'undefined') {
        delete query[key]
      }
    }

    const count: number = await Page.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    const results = await Page
      .find(query)
      .skip(skip)
      .limit(limit)
      .lean()

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: results
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listAllSeoPage = async () => {
  try {
    const results = await Page.find({
      active: true,
    }).select({
      _id: 1,
      name: 1,
      url: 1,
      seoMetaTag: 1
    }).lean()

    return {
      data: await setPage(results)
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createSeoPage,
  updateSeoPage,
  deleteSeoPage,
  activeSeoPage,
  listSeoPage,
  listAllSeoPage
}