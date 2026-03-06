import ProjectTempModel from "../../../models/projectTemp"
import ProjectModel from "../../../models/project"
import ProfileModel from "../../../models/profile"
import ChainModel from "../../../models/chain"
import ProjectHighlightModel from "../../../models/projectHighlight"
import ProfileVerifyCodeModel from "../../../models/profileVerifyCode"
import {
  ROLE
} from "../../../consts/profile"
import {
  randomString
} from "../../../helpers/random"
import {
  checkStatusProject,
  setProject,
} from "../../../utils/project/projectTemp"
import {
  NAME_PROJECT,
  PROJECTTEMP_CONFIG,
  STATUSAPPROVE
} from "../../../consts/project"
import {
  IProjectList,
  IQuery,
  IApprove,
  IUpdateProject,
  IFetchFromCoinMarketCap,
  IFetchFromUAT
} from "../../../types/projectTemp"
import {
  checkTypeSocial,
  checkTags,
  checkOnChain,
  checkApprove,
  checkExchange,
  checkPosition,
  checkPositionAdmin
} from "../../../utils/project/projectTemp"
import {
  loggerHistoryProduct
} from "../../../middlewares/log"
import {
  sendMailApprove,
  sendMailReject,
} from "../../../helpers/mailTemple"
import {
  checkSpecialCharacter,
  checkSpecialCharacterProject,
  checkSpecialCharacterToken
} from "../../../helpers/validateFunction"
import {
  fetchProjectPriceById
} from "../../../helpers/exchange"
import {
  prepareQuery
} from "../../../helpers/query"
import {
  fetchProjectByCategoryId,
  getProjectFromUAT
} from "../../../helpers/coinmarketcap"
import PageModel from "../../../models/page"
import { getTagsProject } from "../../../utils/admin/seo/seoMetaTag"
import SeoMetaTagModel from "../../../models/seoMetaTag"

const detailProject = async (id: string) => {
  try {
    const projectTemp = await ProjectTempModel.findOne({
      _id: id
    }).populate({
      path: 'profile',
      select: '_id address name level role image email'
    }).populate({
      path: 'project',
      select: '_id name nameToken addressToken description icon onChain tags contacts startDate'
    }).populate({
      path: 'verifyCodeOwnerProject',
      select: 'address email code'
    }).populate({
      path: 'onChainId',
      select: 'name image'
    })
    if (!projectTemp) {
      throw `projectTemp is not found`
    }
    let isHighlight = false
    if (projectTemp.project) {
      const highlightData = await ProjectHighlightModel.findOne({
        project: projectTemp.project
      })
      isHighlight = highlightData ? true : false
    }

    return {
      data: {
        _id: projectTemp._id,
        profile: projectTemp.profile,
        project: projectTemp.project ? {
          _id: projectTemp.project._id,
          onChain: projectTemp.onChainId ? projectTemp.onChainId.name : projectTemp.onChain,
          tags: projectTemp.project.tags,
          startDate: projectTemp.project.startDate,
          name: projectTemp.project.name,
          nameToken: projectTemp.project.nameToken,
          addressToken: projectTemp.project.addressToken,
          description: projectTemp.project.description,
          icon: projectTemp.project.icon,
          contacts: projectTemp.project.contacts,
        } : null,
        name: projectTemp.name,
        nameToken: projectTemp.nameToken,
        whitePaper: projectTemp.whitePaper,
        onePager: projectTemp.onePager,
        tokenomics: projectTemp.tokenomics,
        addressToken: projectTemp.addressToken,
        description: projectTemp.description,
        icon: projectTemp.icon,
        onChain: projectTemp.onChainId ? projectTemp.onChainId.name : projectTemp.onChain,
        tags: projectTemp.tags,
        contacts: projectTemp.contacts,
        startDate: projectTemp.startDate ? (new Date(projectTemp.startDate)).getTime() : null,
        statusApprove: projectTemp.statusApprove,
        supply: projectTemp.supply,
        maxSupply: projectTemp.maxSupply,
        totalSupply: projectTemp.totalSupply,
        exchange: projectTemp.exchange,
        position: projectTemp.position,
        verifyOwnerProject: projectTemp.verifyOwnerProject,
        verifyCodeOwnerProject: projectTemp.verifyCodeOwnerProject,
        headerImg: projectTemp.headerImg ? projectTemp.headerImg : '',
        thumbnail: projectTemp.thumbnail ? projectTemp.thumbnail : '',
        isHighlight: isHighlight,
        statusProject: projectTemp.statusProject ? projectTemp.statusProject : '',
        isFreeToPlay: projectTemp.isFreeToPlay ? projectTemp.isFreeToPlay : false,
        onChainId: projectTemp.onChainId ? projectTemp.onChainId._id : '',
        imageChain: projectTemp.onChainId ? projectTemp.onChainId.image : ''
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listProject = async (data: IProjectList) => {
  try {
    let query: IQuery = {}
    let page = 0
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : "-createdAt"
    if ((typeof data.address != 'undefined')) {
      const profileData = await ProfileModel.findOne({ address: data.address })
      if (!profileData) {
        throw `User with public address is not found`
      }
      if (
        data &&
        profileData
      ) {
        query.profile = profileData._id
      }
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

    const limit = data.limit ? data.limit : PROJECTTEMP_CONFIG.PAGE_LIMIT;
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
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .populate({
        path: 'onChainId',
        select: 'name image'
      })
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

const approveProject = async (data: IApprove) => {
  try {
    const projectTemp = await ProjectTempModel.findOne({
      _id: data.projectTempId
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
      action: "admin checked",
      status: resultProject.statusApprove.toString(),
      event: "project",
      text: data.text
    })
    if (data.statusApprove == STATUSAPPROVE[3]) {
      await sendMailApprove(
        "Project",
        resultProject.profile.email,
        null
      )
    } else {
      await sendMailReject(
        "Project",
        resultProject.profile.email,
        data.text,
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

const listUnverifyExchange = async () => {
  try {
    const exchageList = await ProjectTempModel.aggregate(
      [
        {
          $match: {
            'exchange.status': "UnVerify"
          }
        },
        {
          "$project": {
            "exchange": {
              "$filter": {
                "input": "$exchange",
                "as": "item",
                "cond": {
                  "$eq": ["$$item.status", "UnVerify"]
                }
              }
            }
          }
        },
        {
          "$unwind": "$exchange"
        },
        {
          '$group':
          {
            _id: "$exchange.name"
          }
        }
      ]
    )

    return {
      data: exchageList
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateProject = async (data: IUpdateProject) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    const nameValidated: String = await checkSpecialCharacterProject(data.name.trim());
    const nameTokenValidated: String = await checkSpecialCharacterToken(data.nameToken.trim());
    if (profileData) {
      if (!await checkTypeSocial(data.contacts)) {
        throw `TypeSocial is wrong`
      }
      if (!await checkTags(data.tags)) {
        throw `Tags is wrong`
      }
      if (!await checkApprove(data.statusApprove)) {
        throw `statusApprove is wrong`
      }
      if (!await checkExchange(data.exchange)) {
        throw `exchange is wrong`
      }
      if (!await checkPositionAdmin(data.position)) {
        throw `Position is wrong`
      }
      if (!await checkStatusProject(data.statusProject)) {
        throw `Status Project is wrong`
      }

      const checkNameToken = await ProjectTempModel.findOne({
        _id: { $ne: data.projectTempId },
        nameToken:
          nameTokenValidated.toUpperCase(),
        name: nameValidated
      })
      if (checkNameToken) {
        throw `Name Token duplicate`
      }

      const checkProjectTemp = await ProjectTempModel.findOne({
        _id: data.projectTempId
      })
      if (checkProjectTemp) {
        const checkNameToken = await ProjectTempModel.findOne({
          nameToken: nameTokenValidated.toUpperCase(),
          name: nameValidated
        })
        const checkNameTokenProject = await ProjectModel.findOne({
          _id: { $ne: checkProjectTemp.project },
          nameToken:
            nameTokenValidated.toUpperCase(),
          name: nameValidated
        })
        if ((checkNameToken && data.projectTempId != checkNameToken._id) || checkNameTokenProject) {
          throw `Name Token duplicate`
        }
        const resultUpdate: any = await ProjectTempModel.findOneAndUpdate({
          _id: data.projectTempId
        }, {
          name: nameValidated,
          nameToken: nameTokenValidated.toUpperCase(),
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
          isFreeToPlay: data.isFreeToPlay
        }, {
          new: true
        }).populate({
          path: 'onChainId',
          select: 'name image'
        })
        await loggerHistoryProduct({
          profileId: resultUpdate.profile,
          projectTempId: resultUpdate._id,
          action: "update",
          status: data.statusApprove ? data.statusApprove.toString() : '',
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
            onChain: resultUpdate.onChainId ? resultUpdate.onChainId.name : resultUpdate.onChain,
            tags: resultUpdate.tags,
            contacts: resultUpdate.contacts,
            supply: resultUpdate.supply,
            maxSupply: resultUpdate.maxSupply,
            totalSupply: resultUpdate.totalSupply,
            exchange: resultUpdate.exchange,
            whitePaper: resultUpdate.whitePaper,
            onePager: resultUpdate.onePager,
            tokenomics: resultUpdate.tokenomics,
            startDate: resultUpdate.startDate ? (new Date(resultUpdate.startDate)).getTime() : null,
            statusApprove: resultUpdate.statusApprove,
            headerImg: resultUpdate.headerImg,
            thumbnail: resultUpdate.thumbnail,
            statusProject: resultUpdate.statusProject ? resultUpdate.statusProject : '',
            isFreeToPlay: resultUpdate.isFreeToPlay ? resultUpdate.isFreeToPlay : '',
            onChainId: resultUpdate.onChainId ? resultUpdate.onChainId._id : '',
            imageChain: resultUpdate.onChainId ? resultUpdate.onChainId.image : ''
          }
        }
      } else {
        throw `projectTemp is not found`
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const fetchFromCoinMarketCap = async (data: IFetchFromCoinMarketCap) => {
  try {
    const result = await fetchProjectByCategoryId(data.userId, data.categoryId)
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const fetchDataFromUAT = async (data: IFetchFromUAT) => {
  try {
    const listProject = await getProjectFromUAT()
    const insertBulk = ProjectTempModel.collection.initializeUnorderedBulkOp()

    const foundAdmin = await ProfileModel.findOne({ role: ROLE[3] }).lean()
    const codeVerifile = randomString(6)
    const dateTime = new Date().getTime()
    const newVerify: any = new ProfileVerifyCodeModel({
      address: foundAdmin.address,
      email: foundAdmin.email,
      code: codeVerifile,
      createdAt: dateTime,
      updatedAt: dateTime,
    })

    await newVerify.save()

    for (let i = 0; i < listProject.length; i++) {

      const project = listProject[i]
      let onChain = project.onChain || null
      let onChainId = null

      if (onChain) {
        if (onChain == "bnb") {
          onChain = "BSC"
        }
        const foundChain = await ChainModel.findOne({
          name: { $regex: new RegExp(`^${onChain}$`), $options: 'i' }
        }).select({
          name: 1
        }).lean()
        if (foundChain) {
          onChainId = foundChain._id
          onChain = foundChain.name
        }
      }
      insertBulk.find({
        addressToken: project.addressToken,
        nameToken: (project.nameToken).toUpperCase()
      })
        .upsert()
        .updateOne(
          {
            $setOnInsert: {
              profile: data.userId,
              project: null,
              name: (project.name).toUpperCase(),
              nameToken: (project.nameToken).toUpperCase(),
              position: project.position,
              verifyOwnerProject: project.verifyOwnerProject,
              verifyCodeOwnerProject: newVerify._id,
              whitePaper: project.whitePaper,
              onePager: project.onePager,
              tokenomics: project.tokenomics,
              addressToken: project.addressToken,
              description: project.description,
              supply: project.supply,
              maxSupply: project.maxSupply,
              totalSupply: project.totalSupply,
              exchange: project.exchange,
              icon: project.icon,
              onChain: onChain,
              onChainId: onChainId,
              tags: project.tags,
              contacts: project.contacts,
              startDate: project.startDate,
              statusApprove: STATUSAPPROVE[1],
              headerImg: project.headerImg,
              thumbnail: project.thumbnail,
              statusProject: project.statusProject,
              isFreeToPlay: project.isFreeToPlay,
              updatedAt: project.updatedAt,
              createdAt: project.createdAt,
              idCoinmarketcap: project.idCoinmarketcap,
              otherPlatform: project.otherPlatform
            },
          }
        );
    }
    if (insertBulk.length > 0) {
      await insertBulk.execute()
    }
    return {
      data: {
        success: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listProject,
  detailProject,
  approveProject,
  listUnverifyExchange,
  updateProject,
  fetchFromCoinMarketCap,
  fetchDataFromUAT
}
