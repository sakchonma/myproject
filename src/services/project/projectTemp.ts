import ProjectTempModel from "../../models/projectTemp"
import ProfileVerifyCodeModel from "../../models/profileVerifyCode"
import ProjectModel from "../../models/project"
import {
  checkTags,
  checkOnChain,
  checkApprove,
  setProject,
} from "../../utils/project/projectTemp"
import {
  PROJECTTEMP_CONFIG,
  STATUSAPPROVE,
  FROMFEATURE,
  NAME_PROJECT
} from "../../consts/project"
import {
  ICreateProject,
  IUpdateProject,
  IProjectList,
  IQuery,
  IVerifyEmail,
  IProjectFromList,
  IApproveProjectFrom
} from "../../types/projectTemp"
import {
  loggerHistoryProduct
} from "../../middlewares/log"
import {
  randomString
} from "../../helpers/random"
import {
  sendMailCodeToVerifyProject,
  sendMailApprove
} from "../../helpers/mailTemple"
import {
  checkSpecialCharacterProject,
  checkSpecialCharacterToken,
  checkContacts
} from "../../helpers/validateFunction"
import {
  validateData
} from "../../helpers/projectTemp"
import mongoose from "mongoose"
import { prepareQuery } from "../../helpers/query"
import {
  getRpcFaster,
  findChainIdByName
} from "../../helpers/rpc"
import PageModel from "../../models/page"
import { getTagsProject } from "../../utils/admin/seo/seoMetaTag"
import SeoMetaTagModel from "../../models/seoMetaTag"
import {
  fetchProjectPriceById
} from "../../helpers/exchange"
import {
  checkValidateFormat
} from "../../utils/project/projectTemp"

const ObjectId = mongoose.Types.ObjectId

const createProject = async (data: ICreateProject) => {
  try {
    await checkValidateFormat(data.icon, data.headerImg, data.thumbnail, data.verifyOwnerProject)
    await checkContacts(data.contacts)
    const dateTime = new Date().getTime()
    const nameValidated: String = await checkSpecialCharacterProject(data.name.trim());
    const nameTokenValidated: String = await checkSpecialCharacterToken(data.nameToken.trim());
    await validateData(data)
    const checkName = await ProjectTempModel.findOne({
      name:
        nameValidated.toUpperCase()
    }).lean()
    const checkNameProject = await ProjectModel.findOne({
      name:
        nameValidated.toUpperCase()
    }).lean()
    if (checkName || checkNameProject) {
      throw `Name duplicate`
    }
    const newProject: any = new ProjectTempModel({
      profile: data.userId,
      project: null,
      name: (nameValidated).toUpperCase(),
      nameToken: (nameTokenValidated).toUpperCase(),
      position: data.position,
      verifyOwnerProject: data.verifyOwnerProject,
      verifyCodeOwnerProject: data.verifyCodeOwnerProject,
      whitePaper: data.whitePaper,
      onePager: data.onePager,
      tokenomics: data.tokenomics,
      addressToken: data.addressToken,
      description: data.description,
      supply: data.supply,
      maxSupply: data.maxSupply,
      totalSupply: data.totalSupply,
      exchange: data.exchange,
      icon: data.icon,
      onChain: data.onChain,
      onChainId: data.onChainId,
      tags: data.tags,
      contacts: data.contacts,
      createdAt: dateTime,
      updatedAt: dateTime,
      startDate: data.startDate,
      statusApprove: data.statusApprove,
      headerImg: data.headerImg,
      thumbnail: data.thumbnail,
      statusProject: data.statusProject,
      isFreeToPlay: data.isFreeToPlay,
    })
    newProject.save()
    await loggerHistoryProduct({
      profileId: data.userId,
      projectTempId: newProject._id,
      action: "create",
      status: data.statusApprove.toString(),
      event: "project"
    })
    return {
      data: {
        _id: newProject._id,
        name: newProject.name,
        nameToken: newProject.nameToken,
        position: newProject.position,
        verifyOwnerProject: newProject.verifyOwnerProject,
        verifyCodeOwnerProject: newProject.verifyCodeOwnerProject,
        whitePaper: newProject.whitePaper,
        onePager: newProject.onePager,
        tokenomics: newProject.tokenomics,
        addressToken: newProject.addressToken,
        description: newProject.description,
        icon: newProject.icon,
        onChain: newProject.onChain,
        onChainId: newProject.onChainId,
        tags: newProject.tags,
        contacts: newProject.contacts,
        supply: newProject.supply,
        maxSupply: newProject.maxSupply,
        totalSupply: newProject.totalSupply,
        exchange: newProject.exchange,
        startDate: (new Date(newProject.startDate)).getTime(),
        statusApprove: newProject.statusApprove,
        headerImg: newProject.headerImg,
        thumbnail: newProject.thumbnail,
        statusProject: newProject.statusProject,
        isFreeToPlay: newProject.isFreeToPlay
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailProject = async (id: string, userId: string) => {
  try {
    const foundProjectTemp = await ProjectTempModel.aggregate([{
      $match: {
        _id: ObjectId(id),
        profile: ObjectId(userId)
      }
    },
    {
      "$lookup":
      {
        "from": "chains",
        "localField": "onChainId",
        "foreignField": "_id",
        "as": "chain"
      },
    },
    {
      "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true }
    }
    ])

    if (foundProjectTemp.length == 0) {
      throw `projectTemp is not found`
    }

    const projectTemp = foundProjectTemp[0]
    let chainDataId = projectTemp.onChainId
    const onChain = projectTemp.onChain
    if (!chainDataId && onChain) {
      chainDataId = await findChainIdByName(onChain)
    }
    const rpcFasterData = await getRpcFaster(chainDataId)

    return {
      data: {
        _id: projectTemp._id,
        name: projectTemp.name,
        nameToken: projectTemp.nameToken,
        whitePaper: projectTemp.whitePaper,
        onePager: projectTemp.onePager,
        tokenomics: projectTemp.tokenomics,
        addressToken: projectTemp.addressToken,
        description: projectTemp.description,
        icon: projectTemp.icon,
        onChain: projectTemp.chain ? projectTemp.chain.name : projectTemp.onChain,
        supply: projectTemp.supply,
        maxSupply: projectTemp.maxSupply,
        totalSupply: projectTemp.totalSupply,
        exchange: projectTemp.exchange,
        tags: projectTemp.tags,
        contacts: projectTemp.contacts,
        startDate: (new Date(projectTemp.startDate)).getTime(),
        statusApprove: projectTemp.statusApprove,
        position: projectTemp.position,
        verifyOwnerProject: projectTemp.verifyOwnerProject,
        verifyCodeOwnerProject: projectTemp.verifyCodeOwnerProject,
        headerImg: projectTemp.headerImg ? projectTemp.headerImg : '',
        thumbnail: projectTemp.thumbnail ? projectTemp.thumbnail : '',
        statusProject: projectTemp.statusProject ? projectTemp.statusProject : '',
        isFreeToPlay: projectTemp.isFreeToPlay ? projectTemp.isFreeToPlay : false,
        project: projectTemp.project ? projectTemp.project : '',
        onChainId: projectTemp.chain ? projectTemp.chain._id : '',
        chainImage: projectTemp.chain ? projectTemp.chain.image : '',
        chain: rpcFasterData,
        fromFeature: projectTemp.fromFeature,
        fromId: projectTemp.fromId
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateProject = async (data: IUpdateProject) => {
  try {
    await checkValidateFormat(data.icon, data.headerImg, data.thumbnail, data.verifyOwnerProject)
    await checkContacts(data.contacts)
    const dateTime = new Date().getTime()
    const nameValidated: String = await checkSpecialCharacterProject(data.name.trim())
    const nameTokenValidated: String = await checkSpecialCharacterToken(data.nameToken.trim())

    await validateData(data)
    const checkNameDup = await ProjectTempModel.findOne({
      _id: { $ne: data.projectTempId },
      name:
        nameValidated.toUpperCase()
    }).lean()
    const checkProjectTemp = await ProjectTempModel.findOne({
      _id: data.projectTempId
    }).lean()
    if (checkNameDup) {
      throw `Name duplicate`
    }
    if (checkProjectTemp) {
      const checkName = await ProjectTempModel.findOne({
        name:
          nameValidated.toUpperCase()
      }).lean()
      const checkNameProject = await ProjectModel.findOne({
        _id: { $ne: checkProjectTemp.project },
        name:
          nameValidated.toUpperCase()
      }).lean()
      if ((checkName && data.projectTempId != checkName._id) || checkNameProject) {
        throw `Name duplicate`
      }
      const resultUpdate: any = await ProjectTempModel.findOneAndUpdate({
        _id: data.projectTempId
      }, {
        name: (nameValidated).toUpperCase(),
        nameToken: (nameTokenValidated).toUpperCase(),
        position: data.position,
        verifyOwnerProject: data.verifyOwnerProject,
        verifyCodeOwnerProject: data.verifyCodeOwnerProject,
        whitePaper: data.whitePaper,
        onePager: data.onePager,
        tokenomics: data.tokenomics,
        addressToken: data.addressToken,
        description: data.description,
        icon: data.icon,
        onChain: data.onChain,
        onChainId: data.onChainId,
        supply: data.supply,
        maxSupply: data.maxSupply,
        totalSupply: data.totalSupply,
        exchange: data.exchange,
        tags: data.tags,
        contacts: data.contacts,
        updatedAt: dateTime,
        startDate: data.startDate,
        statusApprove: data.statusApprove,
        headerImg: data.headerImg,
        thumbnail: data.thumbnail,
        statusProject: data.statusProject,
        isFreeToPlay: data.isFreeToPlay,
      }, {
        returnOriginal: false
      }).lean()
      await loggerHistoryProduct({
        profileId: resultUpdate.profile,
        projectTempId: resultUpdate._id,
        action: "update",
        status: data.statusApprove.toString(),
        event: "project"
      })
      return {
        data: {
          _id: resultUpdate._id,
          name: resultUpdate.name,
          nameToken: resultUpdate.nameToken,
          position: resultUpdate.position,
          verifyOwnerProject: resultUpdate.verifyOwnerProject,
          verifyCodeOwnerProject: resultUpdate.verifyCodeOwnerProject,
          addressToken: resultUpdate.addressToken,
          description: resultUpdate.description,
          icon: resultUpdate.icon,
          onChain: resultUpdate.onChain,
          onChainId: resultUpdate.onChainId,
          tags: resultUpdate.tags,
          contacts: resultUpdate.contacts,
          supply: resultUpdate.supply,
          maxSupply: resultUpdate.maxSupply,
          totalSupply: resultUpdate.totalSupply,
          exchange: resultUpdate.exchange,
          whitePaper: resultUpdate.whitePaper,
          onePager: resultUpdate.onePager,
          tokenomics: resultUpdate.tokenomics,
          startDate: (new Date(resultUpdate.startDate)).getTime(),
          statusApprove: resultUpdate.statusApprove,
          headerImg: resultUpdate.headerImg,
          thumbnail: resultUpdate.thumbnail,
          statusProject: resultUpdate.statusProject,
          isFreeToPlay: resultUpdate.isFreeToPlay,
        }
      }
    } else {
      throw `projectTemp is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listProject = async (data: IProjectList) => {
  try {
    let query: IQuery = {}
    let page = 0
    let sort = '-createdAt'

    if (
      data &&
      data.userId
    ) {
      query.profile = data.userId
    }
    if (
      data &&
      data.name
    ) {
      query.name = { '$regex': await prepareQuery(data.name), '$options': 'i' }
    }
    if (
      data &&
      data.nameToken
    ) {
      query.nameToken = { '$regex': await prepareQuery(data.nameToken), '$options': 'i' }
    }
    if (
      data &&
      data.tags
    ) {
      const tags = data.tags.replace(/ /g, '').split(',')
      const arrayTags = data.tags.split(',')
      if (!await checkTags(arrayTags)) {
        throw `Tags is wrong`
      }
      query.tags = { $in: tags }
    }
    if (
      data &&
      data.statusApprove
    ) {
      const statusApprove = data.statusApprove.replace(/ /g, '').split(',')
      const arrayApprove = data.statusApprove.split(',')
      for (let index = 0; index < arrayApprove.length; index++) {
        const elementApprove = arrayApprove[index];
        if (!await checkApprove(elementApprove)) {
          throw `statusApprove is wrong`
        }
      }

      query.statusApprove = { $in: statusApprove }
    }
    if (
      data &&
      data.onChain
    ) {
      const onChain = data.onChain.replace(/ /g, '').split(',')
      const arrayOnchain = data.onChain.split(',')
      for (let index = 0; index < arrayOnchain.length; index++) {
        const elementOnchain = arrayOnchain[index];
        if (!await checkOnChain(elementOnchain)) {
          throw `onChain is wrong`
        }
      }
      query.onChain = { $in: onChain }
    }

    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = PROJECTTEMP_CONFIG.PAGE_LIMIT
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await ProjectTempModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await ProjectTempModel
      .find(query)
      .populate({
        path: "onChainId",
        select: "name image"
      })
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .lean()
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setProject(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const sendEmailVerifyCodeTemp = async (data: IVerifyEmail) => {
  try {
    const codeVerifile = randomString(6)
    const dateTime = new Date().getTime()

    const newVerify: any = new ProfileVerifyCodeModel({
      address: data.address,
      email: data.email,
      code: codeVerifile,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newVerify.save()
    await sendMailCodeToVerifyProject(
      data.email.toString(),
      codeVerifile
    )
    return {
      data: {
        idVerify: newVerify._id,
        sendEmail: true,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getListByIdCoinMarketCap = async () => {
  try {
    const projectTemp = await ProjectTempModel.find({
      idCoinmarketcap: {
        $ne: null,
      },
      statusApprove: STATUSAPPROVE[3]
    })
    return {
      data: {
        listProjectTemp: projectTemp
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listProjectFrom = async (data: IProjectFromList) => {
  try {
    let query: IQuery = {}
    const page: number = data && data.page ? data.page : 0
    const sort = '-createdAt'
    const limit = data.limit ? data.limit : PROJECTTEMP_CONFIG.PAGE_LIMIT
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    query.fromFeature = FROMFEATURE[1]

    if (
      data &&
      data.userId
    ) {
      query.profile = data.userId
    }
    if (
      data &&
      data.name
    ) {
      query.name = { '$regex': await prepareQuery(data.name), '$options': 'i' }
    }
    if (
      data &&
      data.nameToken
    ) {
      query.nameToken = { '$regex': await prepareQuery(data.nameToken), '$options': 'i' }
    }
    if (
      data &&
      data.tags
    ) {
      const tags = data.tags.replace(/ /g, '').split(',')
      const arrayTags = data.tags.split(',')
      if (!await checkTags(arrayTags)) {
        throw `Tags is wrong`
      }
      query.tags = { $in: tags }
    }
    if (
      data &&
      data.statusApprove
    ) {
      const statusApprove = data.statusApprove.replace(/ /g, '').split(',')
      const arrayApprove = data.statusApprove.split(',')
      for (let index = 0; index < arrayApprove.length; index++) {
        const elementApprove = arrayApprove[index];
        if (!await checkApprove(elementApprove)) {
          throw `statusApprove is wrong`
        }
      }

      query.statusApprove = { $in: statusApprove }
    }
    if (
      data &&
      data.onChain
    ) {
      const onChain = data.onChain.replace(/ /g, '').split(',')
      const arrayOnchain = data.onChain.split(',')
      for (let index = 0; index < arrayOnchain.length; index++) {
        const elementOnchain = arrayOnchain[index];
        if (!await checkOnChain(elementOnchain)) {
          throw `onChain is wrong`
        }
      }
      query.onChain = { $in: onChain }
    }

    const count: number = await ProjectTempModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await ProjectTempModel
      .find(query)
      .populate({
        path: "onChainId",
        select: "name image"
      })
      .populate({
        path: "icoTemp",
        select: "_id projectFromStatus"
      })
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .lean()

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setProject(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const approveProjectFrom = async (data: IApproveProjectFrom) => {
  try {
    const projectTemp = await ProjectTempModel.findOne({
      _id: data.projectTempId,
      fromFeature: FROMFEATURE[1],
      profile: data.userId
    })
    if (!projectTemp) {
      throw `projectTemp is not found`
    }
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }
    const dateTime = new Date().getTime()
    if (data.statusApprove == STATUSAPPROVE[3]) {
      if (projectTemp.project) {
        const newProject = await ProjectModel.findOneAndUpdate({
          _id: projectTemp.project
        }, {
          profile: projectTemp.profile,
          name: projectTemp.name,
          nameToken: projectTemp.nameToken,
          whitePaper: projectTemp.whitePaper,
          onePager: projectTemp.onePager,
          tokenomics: projectTemp.tokenomics,
          addressToken: projectTemp.addressToken,
          description: projectTemp.description,
          icon: projectTemp.icon,
          onChain: projectTemp.onChain,
          onChainId: projectTemp.onChainId,
          tags: projectTemp.tags,
          contacts: projectTemp.contacts,
          updatedAt: dateTime,
          startDate: projectTemp.startDate,
          supply: projectTemp.supply,
          maxSupply: projectTemp.maxSupply,
          totalSupply: projectTemp.totalSupply,
          exchange: projectTemp.exchange,
          headerImg: projectTemp.headerImg,
          thumbnail: projectTemp.thumbnail,
          statusProject: projectTemp.statusProject,
          isFreeToPlay: projectTemp.isFreeToPlay,
        }, {
          returnOriginal: false
        })
        await ProjectTempModel.findOneAndUpdate({
          _id: data.projectTempId
        }, {
          project: newProject._id,
          updatedAt: dateTime,
        })
        fetchProjectPriceById(projectTemp.project)
      } else {
        const newProject: any = new ProjectModel({
          profile: projectTemp.profile,
          name: projectTemp.name,
          nameToken: projectTemp.nameToken,
          whitePaper: projectTemp.whitePaper,
          onePager: projectTemp.onePager,
          tokenomics: projectTemp.tokenomics,
          addressToken: projectTemp.addressToken,
          description: projectTemp.description,
          icon: projectTemp.icon,
          onChain: projectTemp.onChain,
          onChainId: projectTemp.onChainId,
          tags: projectTemp.tags,
          contacts: projectTemp.contacts,
          createdAt: dateTime,
          updatedAt: dateTime,
          startDate: projectTemp.startDate,
          supply: projectTemp.supply,
          maxSupply: projectTemp.maxSupply,
          totalSupply: projectTemp.totalSupply,
          exchange: projectTemp.exchange,
          headerImg: projectTemp.headerImg,
          thumbnail: projectTemp.thumbnail,
          statusProject: projectTemp.statusProject,
          isFreeToPlay: projectTemp.isFreeToPlay,
        })
        const savedProject = await newProject.save()
        fetchProjectPriceById(savedProject._id)
        await ProjectTempModel.findOneAndUpdate({
          _id: data.projectTempId
        }, {
          project: newProject._id,
          updatedAt: dateTime,
        })
      }
    }
    const resultProject = await ProjectTempModel.findOneAndUpdate({
      _id: data.projectTempId
    }, {
      statusApprove: data.statusApprove,
      updatedAt: dateTime,
    }, {
      returnOriginal: false
    }).populate({
      path: "profile",
      select: "email"
    }).populate({
      path: "onChainId",
      select: "name image"
    })
    await loggerHistoryProduct({
      profileId: resultProject.profile,
      projectTempId: resultProject._id,
      action: "checked",
      status: resultProject.statusApprove.toString(),
      event: "project",
      text: null
    })
    if (data.statusApprove == STATUSAPPROVE[3]) {
      await sendMailApprove(
        "Project",
        resultProject.profile.email,
        null
      )
    }

    const tags = getTagsProject(resultProject.tags)
    if (resultProject.project) {
      resultProject.name = resultProject.name.toLowerCase()
      const pageInfo = await PageModel.findOne({
        name: NAME_PROJECT + '_' + resultProject.nameToken + '_' + resultProject.name
      })

      if (!pageInfo) {
        // save seo meta tag
        const seo = new SeoMetaTagModel({
          titleTag: resultProject.name,
          metaDescription: resultProject.description,
          keyword: resultProject.nameToken + ', ' + resultProject.name + ', ' + tags,
          metaRobots: 'index',
          createdAt: dateTime,
          updatedAt: dateTime
        })
        const seoSave = await seo.save()

        // save seo page
        const page = new PageModel({
          seoMetaTag: seoSave._id,
          name: NAME_PROJECT + '_' + resultProject.nameToken + '_' + resultProject.name,
          url: '/' + NAME_PROJECT + '/' + resultProject.nameToken + '/' + resultProject.name,
          type: 'auto',
          active: true,
          createdAt: dateTime,
          updatedAt: dateTime
        })
        await page.save()
      } else {
        await PageModel.findOneAndUpdate({
          _id: pageInfo._id
        }, {
          name: NAME_PROJECT + '_' + resultProject.nameToken + '_' + resultProject.name,
          url: NAME_PROJECT + '/' + resultProject.nameToken + '/' + resultProject.name,
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })
        await SeoMetaTagModel.findOneAndUpdate({
          _id: pageInfo.seoMetaTag
        }, {
          titleTag: resultProject.name,
          metaDescription: resultProject.description,
          keyword: resultProject.nameToken + ', ' + resultProject.name + ', ' + tags,
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })
      }
    }

    return {
      data: {
        _id: resultProject._id,
        project: resultProject.project,
        profile: resultProject.profile,
        name: resultProject.name,
        nameToken: resultProject.nameToken,
        whitePaper: resultProject.whitePaper,
        onePager: resultProject.onePager,
        tokenomics: resultProject.tokenomics,
        addressToken: resultProject.addressToken,
        description: resultProject.description,
        supply: resultProject.supply,
        maxSupply: resultProject.maxSupply,
        totalSupply: resultProject.totalSupply,
        exchange: resultProject.exchange,
        icon: resultProject.icon,
        onChain: resultProject.onChainId ? resultProject.onChainId.name : resultProject.onChain,
        tags: resultProject.tags,
        contacts: resultProject.contacts,
        startDate: (new Date(resultProject.startDate)).getTime(),
        statusApprove: data.statusApprove,
        isFreeToPlay: resultProject.isFreeToPlay ? resultProject.isFreeToPlay : false,
        statusProject: resultProject.statusProject ? resultProject.statusProject : '',
        onChainId: resultProject.onChainId ? resultProject.onChainId._id : '',
        imageChain: resultProject.onChainId ? resultProject.onChainId.image : ''
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createProject,
  detailProject,
  listProject,
  updateProject,
  sendEmailVerifyCodeTemp,
  getListByIdCoinMarketCap,
  listProjectFrom,
  approveProjectFrom
}