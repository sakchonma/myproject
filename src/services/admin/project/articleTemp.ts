import TempArticleModel from "../../../models/tempArticle"
import ArticleModel from "../../../models/article"
import ProfileModel from "../../../models/profile"
import {
  IAriticleTempList,
  IQueryTemp,
  IApprove,
  IUpdateArticle,
  IArticleSwap
} from "../../../types/article"
import {
  ARTICLE_CONFIG,
  STATUSAPPROVE
} from "../../../consts/project"
import {
  setArticle,
  checkApprove
} from "../../../utils/project/projectTemp"
import {
  loggerHistoryProduct
} from "../../../middlewares/log"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listArticle = async (data: IAriticleTempList) => {
  try {
    let query: IQueryTemp = {}
    let page = 0
    let sort = data.sort ? data.sort : '-index'

    if (
      data &&
      data.projectTempId
    ) {
      query.projectTemp = data.projectTempId
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit ? data.limit : ARTICLE_CONFIG.PAGE_LIMIT
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await TempArticleModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await TempArticleModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setArticle(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const approveArticle = async (data: IApprove) => {
  try {
    let arrayUpdateArticle = []
    const checkProject = await TempArticleModel.findOne({
      _id: data.arrayArticleId[0]._id
    }).populate({
      path: "projectTemp"
    })
    if (!checkProject) {
      throw `article not found`
    }
    if (!checkProject.projectTemp.project) {
      throw `project is not approve`
    }
    const dateTime = new Date().getTime()
    for (let index = 0; index < data.arrayArticleId.length; index++) {
      const articleId = data.arrayArticleId[index]._id
      const statusApprove = data.statusApprove[index]
      if (!await checkApprove(statusApprove)) {
        throw `statusApprove is wrong`
      }
      const checkDataArticle = await TempArticleModel.findOne({
        _id: articleId
      })
      if (statusApprove == STATUSAPPROVE[3]) {
        if (checkDataArticle.article) {
          if (checkDataArticle.wantDelete == true) {
            await TempArticleModel.deleteOne({
              _id: articleId
            })
            await ArticleModel.deleteOne({
              _id: checkDataArticle.article
            })
          } else {
            const newArticle = await ArticleModel.findOneAndUpdate({
              _id: checkDataArticle.article
            }, {
              profile: checkDataArticle.profile,
              tempArticle: checkDataArticle._id,
              project: checkProject.projectTemp.project,
              title: checkDataArticle.title,
              detail: checkDataArticle.detail,
              link: checkDataArticle.link,
              index: checkDataArticle.index,
              imageUrl: checkDataArticle.imageUrl,
              startDate: checkDataArticle.startDate,
              updatedAt: dateTime,
            })
            await TempArticleModel.findOneAndUpdate({
              _id: articleId
            }, {
              article: newArticle._id,
              updatedAt: new Date().getTime(),
            })
          }
        } else {
          const newArticle = new ArticleModel({
            profile: checkDataArticle.profile,
            tempArticle: checkDataArticle._id,
            project: checkProject.projectTemp.project,
            title: checkDataArticle.title,
            detail: checkDataArticle.detail,
            link: checkDataArticle.link,
            index: checkDataArticle.index,
            imageUrl: checkDataArticle.imageUrl,
            startDate: checkDataArticle.startDate,
            createdAt: dateTime,
            updatedAt: dateTime,
          })
          await newArticle.save()
          await TempArticleModel.findOneAndUpdate({
            _id: articleId
          }, {
            article: newArticle._id,
            updatedAt: new Date().getTime(),
          })
        }
      }
      const updateArticle = await TempArticleModel.findOneAndUpdate({
        _id: articleId
      }, {
        statusApprove: statusApprove,
        wantDelete: statusApprove == STATUSAPPROVE[2] ? "false" : checkDataArticle.wantDelete,
        updatedAt: dateTime,
      }, {
        returnOriginal: false
      })
      await loggerHistoryProduct({
        profileId: checkDataArticle.profile,
        projectTempId: checkDataArticle.projectTemp,
        action: "admin checked",
        tempArticleId: checkDataArticle._id,
        status: checkDataArticle.statusApprove.toString(),
        event: "article",
        text: data.text
      })
      arrayUpdateArticle.push({
        _id: checkDataArticle._id,
        project: checkProject.projectTemp.project,
        article: checkDataArticle.article,
        title: checkDataArticle.title,
        detail: checkDataArticle.detail,
        link: checkDataArticle.link,
        index: checkDataArticle.index,
        imageUrl: checkDataArticle.imageUrl,
        startDate: (new Date(checkDataArticle.startDate)).getTime(),
        statusApprove: updateArticle ? updateArticle.statusApprove : "DELETE",
        wantDelete: checkDataArticle.wantDelete,
        isDelete: updateArticle ? false : true,
      })
    }

    return {
      data: arrayUpdateArticle
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateArticle = async (data: IUpdateArticle) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (profileData) {
      if (!await checkApprove(data.statusApprove)) {
        throw `statusApprove is wrong`
      }
      const checkArticle = await TempArticleModel.findOne({
        _id: data.articleId,
        profile: profileData._id,
      })
      if (checkArticle) {
        const resultUpdate: any = await TempArticleModel.findOneAndUpdate({
          _id: data.articleId
        }, {
          profile: profileData._id,
          title: data.title,
          detail: data.detail,
          link: data.link,
          index: data.index,
          imageUrl: data.imageUrl,
          startDate: data.startDate,
          updatedAt: dateTime,
          statusApprove: data.statusApprove,
        }, {
          returnOriginal: false
        })
        return {
          data: {
            _id: resultUpdate._id,
            title: resultUpdate.title,
            detail: resultUpdate.detail,
            link: resultUpdate.link,
            index: resultUpdate.index,
            imageUrl: resultUpdate.imageUrl,
            startDate: (new Date(resultUpdate.startDate)).getTime(),
            statusApprove: resultUpdate.statusApprove,
          }
        }
      } else {
        throw `article is not found`
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const articleSwap = async (data: IArticleSwap) => {
  const dateTime = new Date()

  try {

    const processUpdate = async dataUpdate => {

      let bulk = await ArticleModel.collection.initializeUnorderedBulkOp();
      for (const item of dataUpdate) {
        const { articleId, index } = item
        bulk.find({ _id: ObjectId(articleId)/*, active: true*/ }).updateOne({ $set: { index, updatedAt: dateTime } });
      }

      const result = await bulk.execute();
      return result;
    }

    await processUpdate(data.listArticle)

    const result = await articleSwapListServices()

    return {
      ...result
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

const articleSwapListServices = async () => {

  try {

    const result = await ArticleModel
      .find({})
      .sort({ index: 1 })
      .select({
        title: 1,
        index: 1
      })
      .lean()

    return { data: result }

  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

export {
  listArticle,
  approveArticle,
  updateArticle,
  articleSwap
}