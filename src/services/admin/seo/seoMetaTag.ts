import SeoMetaTagModel from "../../../models/seoMetaTag"
import PageModel from "../../../models/page"
import BlogModel from "../../../models/blog"
import ProjectModel from "../../../models/project"
import { TournamentDetail as TournamentDetailModel } from "../../../models/tournamentDetail"
import {
  ICreateSeoMetaTag,
  IUpdateSeoMetaTag,
  ISeoMetaTagList,
  IQueryListSeoMetaTag,
  IDeleteSeoMetaTag,
  ISeoMetaTagDetailAdmin,
  IGeneratePageAndSeoMetaTagAdmin
} from "../../../types/seoMetaTag"
import { prepareQuery } from "../../../helpers/query"
import { getTags, getTagsProject } from "../../../utils/admin/seo/seoMetaTag"
import {
  NAME_BLOG,
} from "../../../consts/blog"
import {
  NAME_PROJECT,
} from "../../../consts/project"
import {
  NAME_TOURNAMENT,
} from "../../../consts/tournament"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createSeoMetaTag = async (data: ICreateSeoMetaTag) => {
  try {
    const checkPageId = await PageModel.findOne({ _id: data.pageId })
    if (!checkPageId) {
      throw `pageId is not found!`
    }
    const checkPageSeoMetaTag = await PageModel.findOne({ _id: data.pageId, seoMetaTag: { $exists: true } })
    if (checkPageSeoMetaTag) {
      throw `pageId is already have seoMetaTag!`
    }
    const dateTime = new Date().getTime()
    if (data.altImage === "") {
      data.altImage = null
    }

    const saveSeoMetaTag = new SeoMetaTagModel({
      titleTag: data.titleTag,
      metaDescription: data.metaDescription,
      keyword: data.keyword,
      metaRobots: data.metaRobots,
      altImage: data.altImage,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await saveSeoMetaTag.save()

    await PageModel.findOneAndUpdate({
      _id: ObjectId(data.pageId)
    }, {
      seoMetaTag: saveSeoMetaTag._id,
      updatedAt: dateTime,
    }, {
      returnOriginal: false
    })

    return {
      data: {
        _id: saveSeoMetaTag._id,
        titleTag: data.titleTag,
        metaDescription: data.metaDescription,
        keyword: data.keyword,
        metaRobots: data.metaRobots,
        altImage: data.altImage,
        pageId: data.pageId,
        createdAt: dateTime,
        updatedAt: dateTime,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateSeoMetaTag = async (data: IUpdateSeoMetaTag) => {
  try {
    const checkMetaTagId = await SeoMetaTagModel.findOne({ _id: data.metaTagId })
    if (!checkMetaTagId) {
      throw `MetaTagId is not found!`
    }
    const dateTime = new Date().getTime()
    if (data.altImage === "") {
      data.altImage = null
    }

    const updateData: any = await SeoMetaTagModel.findOneAndUpdate({
      _id: data.metaTagId
    }, {
      titleTag: data.titleTag,
      metaDescription: data.metaDescription,
      keyword: data.keyword,
      metaRobots: data.metaRobots,
      altImage: data.altImage,
      updatedAt: dateTime
    }, {
      new: true
    })

    return {
      data: {
        _id: updateData._id,
        titleTag: data.titleTag,
        metaDescription: data.metaDescription,
        keyword: data.keyword,
        metaRobots: data.metaRobots,
        altImage: data.altImage,
        updatedAt: new Date(updateData.updatedAt).getTime()
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listSeoMetaTag = async (data: ISeoMetaTagList) => {
  try {
    let query: IQueryListSeoMetaTag = {}
    const page = data.page ? data.page : 0;
    const sort = JSON.parse('{"' + data.sort + '":-1}')

    if (
      data &&
      data.search
    ) {
      query.$or = [{
        titleTag: { '$regex': await prepareQuery(data.search), '$options': 'i' }
      }, {
        keyword: { '$regex': await prepareQuery(data.search), '$options': 'i' }
      }]
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await SeoMetaTagModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await SeoMetaTagModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .select({
        _id: 1,
        titleTag: 1,
        metaDescription: 1,
        keyword: 1,
        metaRobots: 1,
        altImage: 1,
        createdAt: { $toLong: "$createdAt" },
      }).lean()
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

const deleteSeoMetaTag = async (data: IDeleteSeoMetaTag) => {
  try {
    const checkMetaTag = await SeoMetaTagModel.findOne({
      _id: data.metaTagId
    })
    if (checkMetaTag) {
      await SeoMetaTagModel.deleteOne({
        _id: data.metaTagId
      })
      return {
        data: {
          _id: checkMetaTag._id,
          titleTag: checkMetaTag.titleTag,
          metaDescription: checkMetaTag.metaDescription,
          keyword: checkMetaTag.keyword,
          metaRobots: checkMetaTag.metaRobots,
          altImage: checkMetaTag.altImage,
        }
      }
    } else {
      throw `MetaTagId is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailSeoMetaTag = async (data: ISeoMetaTagDetailAdmin) => {
  try {
    const result = await SeoMetaTagModel.aggregate(
      [
        {
          $match: {
            _id: ObjectId(data.metaTagId.toString())
          }
        },
        {
          "$lookup":
          {
            "from": "pages",
            "let": { seoMetaTag_id: '$_id' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $eq: ["$seoMetaTag", "$$seoMetaTag_id"]
                  }
                }
              }
            ],
            "as": "page"
          },
        },
        { "$unwind": { "path": "$page", "preserveNullAndEmptyArrays": true } },
        {
          $project: {
            _id: 1,
            titleTag: 1,
            metaDescription: 1,
            keyword: 1,
            metaRobots: 1,
            altImage: 1,
            pageId: "$page._id",
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
          }
        }
      ]
    )

    return {
      data: result.length > 0 ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const generatePageAndSeoMetaTag = async (data: IGeneratePageAndSeoMetaTagAdmin) => {
  try {
    const dateTime = new Date().getTime()
    switch ((data.topic).toUpperCase()) {
      case 'BLOG':
        const allBlog = await BlogModel.find({})
          .select({ _id: 1, tag: 1, profile: 1, title: 1, shortDescription: 1 })
          .populate({
            path: 'tag',
            select: 'name'
          }).populate({
            path: 'profile',
            select: 'name'
          }).lean()
        for (let index = 0; index < allBlog.length; index++) {
          const tags = getTags(allBlog[index].tag)
          allBlog[index].profile.name = allBlog[index].profile.name.toLowerCase()
          const pageInfo = await PageModel.findOne({
            name: NAME_BLOG + '_' + '@' + allBlog[index].profile.name + '_' + (allBlog[index]._id).toString()
          })
          if (pageInfo) {
            await SeoMetaTagModel.findOneAndUpdate(
              { _id: pageInfo.seoMetaTag },
              {
                titleTag: allBlog[index].title,
                metaDescription: allBlog[index].shortDescription,
                keyword: tags + ', ' + allBlog[index].title,
                updatedAt: dateTime
              }, { new: true })

            await PageModel.findOneAndUpdate({
              _id: pageInfo._id
            }, {
              name: NAME_BLOG + '_' + '@' + allBlog[index].profile.name + '_' + (allBlog[index]._id).toString(),
              url: '/' + NAME_BLOG + '/' + '@' + allBlog[index].profile.name + '/' + (allBlog[index]._id).toString(),
              updatedAt: dateTime
            }, {
              new: true
            })
          } else {
            const seo = new SeoMetaTagModel({
              titleTag: allBlog[index].title,
              metaDescription: allBlog[index].shortDescription,
              keyword: tags + ', ' + allBlog[index].title,
              metaRobots: 'index',
              createdAt: dateTime,
              updatedAt: dateTime
            })
            const seoSave = await seo.save()
            const page = new PageModel({
              seoMetaTag: seoSave._id,
              name: NAME_BLOG + '_' + '@' + allBlog[index].profile.name + '_' + (allBlog[index]._id).toString(),
              url: '/' + NAME_BLOG + '/' + '@' + allBlog[index].profile.name + '/' + (allBlog[index]._id).toString(),
              type: 'auto',
              active: true,
              createdAt: dateTime,
              updatedAt: dateTime
            })
            await page.save()
          }
        }
        break
      case 'PROJECT':
        const allProject = await ProjectModel.find({}).select({ _id: 1, tags: 1, profile: 1, nameToken: 1, name: 1, description: 1 }).lean()
        for (let index = 0; index < allProject.length; index++) {
          const tags = getTagsProject(allProject[index].tags)
          allProject[index].name = allProject[index].name.toLowerCase()
          const pageInfo = await PageModel.findOne({
            name: NAME_PROJECT + '_' + allProject[index].nameToken + '_' + allProject[index].name
          })
          if (pageInfo) {
            await PageModel.findOneAndUpdate({
              _id: pageInfo._id
            }, {
              name: NAME_PROJECT + '_' + allProject[index].nameToken + '_' + allProject[index].name,
              url: '/' + NAME_PROJECT + '/' + allProject[index].nameToken + '/' + allProject[index].name,
              updatedAt: dateTime
            }, {
              new: true
            })
            await SeoMetaTagModel.findOneAndUpdate({
              _id: pageInfo.seoMetaTag
            }, {
              titleTag: allProject[index].name,
              metaDescription: allProject[index].description,
              keyword: allProject[index].nameToken + ', ' + allProject[index].name + ', ' + tags,
              updatedAt: dateTime
            }, {
              new: true
            })
          } else {
            const seo = new SeoMetaTagModel({
              titleTag: allProject[index].name,
              metaDescription: allProject[index].description,
              keyword: allProject[index].nameToken + ', ' + allProject[index].name + ', ' + tags,
              metaRobots: 'index',
              createdAt: dateTime,
              updatedAt: dateTime
            })
            const seoSave = await seo.save()

            const page = new PageModel({
              seoMetaTag: seoSave._id,
              name: NAME_PROJECT + '_' + allProject[index].nameToken + '_' + allProject[index].name,
              url: '/' + NAME_PROJECT + '/' + allProject[index].nameToken + '/' + allProject[index].name,
              type: 'auto',
              active: true,
              createdAt: dateTime,
              updatedAt: dateTime
            })
            await page.save()
          }
        }
        break
      case 'TOURNAMENT':
        const allTournament = await TournamentDetailModel.find({})
          .populate({
            path: 'profile',
            select: '_id name'
          })
          .select({
          _id: 1,
          nameTournament: 1,
          description: 1,
          nameGame: 1,
          typeGame: 1
        }).lean()
        for (let index = 0; index < allTournament.length; index++) {
          allTournament[index].nameTournament = allTournament[index].nameTournament.toLowerCase()
          allTournament[index].profile.name = allTournament[index].profile.name.toLowerCase()
          const pageInfo = await PageModel.findOne({
            name: NAME_TOURNAMENT + '_' + (allTournament[index]._id).toString() + '_' + allTournament[index].nameTournament + '-' + allTournament[index].profile.name
          })
          if (pageInfo) {
            await PageModel.findOneAndUpdate({
              _id: pageInfo._id
            }, {
              name: NAME_TOURNAMENT + '_' + (allTournament[index]._id).toString() + '_' + allTournament[index].nameTournament + '-' + allTournament[index].profile.name,
              url: '/' + NAME_TOURNAMENT + '/' + (allTournament[index]._id).toString() + '/' + allTournament[index].nameTournament + '-' + allTournament[index].profile.name,
              updatedAt: dateTime
            }, {
              new: true
            })
            await SeoMetaTagModel.findOneAndUpdate({
              _id: pageInfo.seoMetaTag
            }, {
              titleTag: allTournament[index].nameTournament,
              metaDescription: allTournament[index].description,
              keyword: allTournament[index].nameGame + ', ' + allTournament[index].typeGame + ', ' + allTournament[index].nameTournament,
              updatedAt: dateTime
            }, {
              new: true
            })
          } else {
            const seo = new SeoMetaTagModel({
              titleTag: allTournament[index].nameTournament,
              metaDescription: allTournament[index].description,
              keyword: allTournament[index].nameGame + ', ' + allTournament[index].typeGame + ', ' + allTournament[index].nameTournament,
              metaRobots: 'index',
              createdAt: dateTime,
              updatedAt: dateTime
            })
            const seoSave = await seo.save()

            const page = new PageModel({
              seoMetaTag: seoSave._id,
              name: NAME_TOURNAMENT + '_' + (allTournament[index]._id).toString() + '_' + allTournament[index].nameTournament + '-' + allTournament[index].profile.name,
              url: '/' + NAME_TOURNAMENT + '/' + (allTournament[index]._id).toString() + '/' + allTournament[index].nameTournament + '-' + allTournament[index].profile.name,
              type: 'auto',
              active: true,
              createdAt: dateTime,
              updatedAt: dateTime
            })
            await page.save()
          }
        }
        break
      default:
        throw 'Invalid topic (Blog, Project, Tournament)'
    }
    return {
      data: 'Success'
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createSeoMetaTag,
  updateSeoMetaTag,
  listSeoMetaTag,
  deleteSeoMetaTag,
  detailSeoMetaTag,
  generatePageAndSeoMetaTag
}
