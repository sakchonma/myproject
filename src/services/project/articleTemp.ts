import TempArticleModel from "../../models/tempArticle"
import articleModel from "../../models/article"
import {
  checkApprove
} from "../../utils/project/projectTemp"
import {
  ICreateArticle,
  IUpdateArticle,
  IAriticleTempList,
  IQueryTemp,
  IDeleteArticle
} from "../../types/article"
import {
  STATUSAPPROVE,
  ROADMAP_CONFIG,
  ARTICLE_CONFIG
} from "../../consts/project"
import {
  setArticle
} from "../../utils/project/projectTemp"
import {
  loggerHistoryProduct
} from "../../middlewares/log"
import {
  checkUrlImage,
  checkLinkUrl
} from "../../helpers/validateFunction"

const createArticle = async (data: ICreateArticle) => {
  try {
    //Validate format input
    await checkUrlImage(data.imageUrl.toString())
    await checkLinkUrl(data.link.toString())
    const dateTime = new Date().getTime()
    //Check approve status
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }
    const newArticle: any = new TempArticleModel({
      profile: data.userId,
      projectTemp: data.projectTempId,
      title: data.title,
      detail: data.detail,
      link: data.link,
      startDate: data.startDate,
      index: data.index,
      imageUrl: data.imageUrl,
      createdAt: dateTime,
      updatedAt: dateTime,
      statusApprove: data.statusApprove,
    })
    //Save
    await newArticle.save()
    await loggerHistoryProduct({
      profileId: newArticle.profile,
      projectTempId: newArticle.projectTemp,
      action: "create",
      tempArticleId: newArticle._id,
      status: data.statusApprove.toString(),
      event: "article"
    })

    return {
      data: {
        _id: newArticle._id,
        title: newArticle.title,
        detail: newArticle.detail,
        link: newArticle.link,
        index: newArticle.index,
        imageUrl: newArticle.imageUrl,
        startDate: (new Date(newArticle.startDate)).getTime(),
        statusApprove: newArticle.statusApprove,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateArticle = async (data: IUpdateArticle) => {
  try {
    //Validate format input
    await checkUrlImage(data.imageUrl.toString())
    await checkLinkUrl(data.link.toString())
    const dateTime = new Date().getTime()
    //Check approve status
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }

    //Find the Article by owner's Id.
    const checkArticle = await TempArticleModel.findOne({
      _id: data.articleId,
      profile: data.userId
    })
    if (!checkArticle) {
      throw `article is not found`
    }

    //Update tempArticle
    const resultUpdate: any = await TempArticleModel.findOneAndUpdate({
      _id: data.articleId
    }, {
      profile: data.userId,
      title: data.title,
      detail: data.detail,
      link: data.link,
      startDate: data.startDate,
      index: data.index,
      imageUrl: data.imageUrl,
      updatedAt: dateTime,
      statusApprove: data.statusApprove,
    }, {
      returnOriginal: false
    })
    await loggerHistoryProduct({
      profileId: resultUpdate.profile,
      projectTempId: resultUpdate.projectTemp,
      action: "update",
      tempArticleId: resultUpdate._id,
      status: data.statusApprove.toString(),
      event: "article"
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
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listArticle = async (data: IAriticleTempList) => {
  try {
    let query: IQueryTemp = {
      profile: data.userId,
      projectTemp: data.projectTempId
    }

    const page = data.page
    const sort = data.sort ? data.sort : '-index'
    // Count total documents by query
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
    //Find a temp article
    const result = await TempArticleModel
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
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

const deleteArticle = async (data: IDeleteArticle) => {
  try {

    const dateTime = new Date().getTime()

    //Find a temp article created by a user.
    const checkRoadmap = await TempArticleModel.findOne({
      _id: data.articleId,
      profile: data.userId
    }).lean()
    if (!checkRoadmap) {
      throw `article is not found`
    }
    //Find approved article.
    const checkRoadmapApprove = await articleModel.findOne({
      tempArticle: data.articleId,
    })
      .select({ _id: 1 })
      .lean()
    if (checkRoadmapApprove) {
      //Update temp article
      const resultUpdate: any = await TempArticleModel.findOneAndUpdate({
        _id: data.articleId
      }, {
        statusApprove: STATUSAPPROVE[1],
        wantDelete: true,
        updatedAt: dateTime,
      }, {
        returnOriginal: false
      })
      await loggerHistoryProduct({
        profileId: resultUpdate.profile,
        projectTempId: resultUpdate.projectTemp,
        action: "delete",
        tempArticleId: resultUpdate._id,
        status: resultUpdate.statusApprove.toString(),
        event: "article"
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
          wantDelete: resultUpdate.wantDelete,
          isDelete: false
        }
      }
    } else {
      if (data.wantDelete == true) {
        //Delete temp article
        await TempArticleModel.deleteOne({
          _id: data.articleId
        })
        await loggerHistoryProduct({
          profileId: checkRoadmap.profile,
          projectTempId: checkRoadmap.projectTemp,
          action: "delete",
          tempArticleId: checkRoadmap._id,
          status: STATUSAPPROVE[3].toString(),
          event: "article"
        })
        return {
          data: {
            _id: checkRoadmap._id,
            title: checkRoadmap.title,
            detail: checkRoadmap.detail,
            link: checkRoadmap.link,
            index: checkRoadmap.index,
            imageUrl: checkRoadmap.imageUrl,
            startDate: (new Date(checkRoadmap.startDate)).getTime(),
            statusApprove: checkRoadmap.statusApprove,
            wantDelete: true,
            isDelete: true
          }
        }
      } else {
        //Update article
        const resultUpdate: any = await TempArticleModel.findOneAndUpdate({
          _id: data.articleId
        }, {
          wantDelete: true,
          updatedAt: dateTime,
        }, {
          returnOriginal: false
        })
        await loggerHistoryProduct({
          profileId: resultUpdate.profile,
          projectTempId: resultUpdate.projectTemp,
          action: "delete",
          tempArticleId: resultUpdate._id,
          status: resultUpdate.statusApprove.toString(),
          event: "article"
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
            wantDelete: resultUpdate.wantDelete,
            isDelete: false
          }
        }
      }

    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createArticle,
  updateArticle,
  listArticle,
  deleteArticle
}