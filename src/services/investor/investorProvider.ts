import {
  ICreateInvestorProvider,
  IUpdateInvestorProvider,
  IListInvestorProvider,
  IDetailInvestorProvider,
  IListAllInvestorProviderEventByProject,
  IListInvestorProviderByKey,
} from "../../types/investorProvider"
import ProfileModel from "../../models/profile"
import InvestorProviderModel from "../../models/investorProvider"
import ProjectModel from "../../models/project"
import InvestorInfoModel from "../../models/investorInfo"
import InvestorKeyModel from "../../models/investorKey"
import InvestorEventProjectModel from "../../models/investorEventProject"
import PermissionModel from "../../models/permission"
import {
  STATUS_PROVIDER,
  ROLE,
  TYPE_LIST,
  STATUS_PROVIDER_FILTER,
} from '../../consts/investor'
import { prepareQuery } from "../../helpers/query"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createInvestorProvider = async (data: ICreateInvestorProvider) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }
    const projectData = await ProjectModel.findOne({ _id: data.projectId }).select({ profile: 1 }).lean()
    if (!projectData) {
      throw `Project is not found`
    }

    const investorData = await InvestorInfoModel.findOne({
      project: data.projectId,
      $or: [
        { profileInvestor: profileData._id },
        { profileOwner: profileData._id }
      ]
    }).select({ _id: 1 }).lean()

    if ((!investorData) && (projectData.profile.toString() != profileData._id.toString())) {
      throw `You are not an investor of this project`
    }

    const dateTime = new Date().getTime()
    const newInvestorProvider: any = new InvestorProviderModel({
      project: data.projectId,
      message: data.message,
      role: profileData._id.toString() == projectData.profile.toString() ? ROLE[1] : ROLE[0],
      isUse: data.isUse,
      title: data.title,
      status: profileData._id.toString() == projectData.profile.toString() ? STATUS_PROVIDER[2] : STATUS_PROVIDER[0],
      createdBy: profileData._id,
      updatedBy: profileData._id,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newInvestorProvider.save()

    if (newInvestorProvider.status == STATUS_PROVIDER[2]) {
      await InvestorInfoModel.updateOne({
        profileInvestor: profileData._id,
        project: data.projectId
      }, {
        $addToSet: { provide: newInvestorProvider._id },
        updatedAt: dateTime,
        updatedBy: projectData.profile
      })
    }

    return {
      data: newInvestorProvider
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateInvestorProvider = async (data: IUpdateInvestorProvider) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (!ROLE.includes(data.role)) {
      throw `Invalid role`
    }

    const dateTime = new Date().getTime()
    const investorProviderUpdated = await InvestorProviderModel.findOneAndUpdate({
      _id: data.investorProviderId
    }, {
      message: data.message,
      role: data.role,
      title: data.title,
      status: STATUS_PROVIDER[0],
      updatedBy: profileData._id,
      updatedAt: dateTime,
    }, {
      new: true
    })

    return {
      data: { data: investorProviderUpdated }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listInvestorProvider = async (data: IListInvestorProvider) => {
  try {
    if (!TYPE_LIST.includes(data.type)) {
      throw `Invalid type`
    }
    if (data.status && !STATUS_PROVIDER_FILTER.includes(data.status)) {
      throw `Invalid status`
    }

    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = (data.sort && data.sortBy) ? JSON.parse('{"' + data.sort + '":' + data.sortBy + '}')
      : data.sort ? JSON.parse('{"' + data.sort + '":1}')
        : { createdAt: -1 }

    let query: any = {}
    query.project = data.projectId
    query.isUse = true
    query.active = true
    query.status = { $ne: STATUS_PROVIDER_FILTER[1] }

    if (data.search) {
      query.title = { '$regex': await prepareQuery(data.search), '$options': 'i' }
    }

    if (data.status && data.status != STATUS_PROVIDER_FILTER[3]) {
      query.status = { '$regex': await prepareQuery(data.status), '$options': 'i' }
    }

    let arrayMyTeamId = []
    if (data.userId) {
      const permissions = await PermissionModel.find({ profile: ObjectId(data.userId), feature: 'Investor', status: 'Accepted' })
      for (let index = 0; index < permissions.length; index++) {
        arrayMyTeamId.push(permissions[index].representative)
      }
      arrayMyTeamId.push(data.userId)
    }

    switch (data.type) {
      case TYPE_LIST[0]:
        break;
      case TYPE_LIST[1]:
        query.role = ROLE[0]
        break;
      case TYPE_LIST[2]:
        query.role = ROLE[1]
        break;
      case TYPE_LIST[3]:
        query.isPin = true
        break;
      case TYPE_LIST[4]:
        query.createdBy = { $in: arrayMyTeamId }
        break;
    }

    const count: number = await InvestorProviderModel.countDocuments(query)

    const result = await InvestorProviderModel
      .find(query)
      .populate({
        path: 'createdBy',
        select: '_id name image email'
      })
      .populate({
        path: 'updatedBy',
        select: '_id name image email'
      })
      .select({
        _id: 1,
        title: 1,
        project: 1,
        message: 1,
        role: 1,
        status: 1,
        isUse: 1,
        isPin: 1,
        createdBy: 1,
        updatedBy: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
      })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()

    for (let index = 0; index < result.length; index++) {
      result[index].createdBy.role = result[index].role
      const totalEvent: number = await InvestorEventProjectModel.countDocuments({ provider: result[index]._id })
      const eventDone: number = await InvestorEventProjectModel.countDocuments({ provider: result[index]._id, isDone: true })
      result[index].totalEvent = totalEvent
      result[index].eventDone = eventDone
    }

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

const detailInvestorProvider = async (data: IDetailInvestorProvider) => {
  try {
    const result = await InvestorProviderModel.findOne({ _id: data.investorProviderId })
      .select({
        _id: 1,
        title: 1,
        project: 1,
        message: 1,
        role: 1,
        status: 1,
        createdBy: 1,
        updatedBy: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
      })
      .lean()

    return {
      data: result ? result : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listAllInvestorProviderEventByProject = async (data: IListAllInvestorProviderEventByProject) => {
  try {
    const projectData = await ProjectModel.findOne({ _id: data.projectId }).select({ profile: 1 }).lean()
    if (!projectData) {
      throw `Project is not found`
    }
    const provideData = await InvestorProviderModel.findOne({ _id: data.provideId, project: data.projectId })
      .select({
        _id: 1,
      }).lean()

    if (!provideData) {
      throw `Provide is not found`
    }
    const investorInfo = await InvestorInfoModel.findOne({ project: data.projectId, profileInvestor: data.userId })
      .select({
        _id: 1,
        profileInvestor: 1,
      }).lean()
    if (!investorInfo) {
      throw `You are not an investor of this porject`
    }

    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = (data.sort && data.sortBy) ? JSON.parse('{"' + data.sort + '":' + data.sortBy + '}')
      : data.sort ? JSON.parse('{"' + data.sort + '":1}')
        : { createdAt: -1 }

    let query: any = {}
    query.project = ObjectId(data.projectId)
    query.provider = ObjectId(data.provideId)
    query.active = true

    const count: number = await InvestorEventProjectModel.countDocuments(query)
    const resultEvent = await InvestorEventProjectModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "createdBy",
          "foreignField": "_id",
          "as": "createdBy"
        },
      },
      { "$unwind": { "path": "$createdBy", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 1,
          name: "$createdBy.name",
          image: "$createdBy.image",
          email: "$createdBy.email",
          description: 1,
          isDone: 1,
          link: 1,
          eventType: 1,
          tokenAddress: 1,
          project: 1,
          profile: 1,
          createdAt: { $toLong: "$createdAt" },
          updatedAt: { $toLong: "$updatedAt" },
        }
      },
      {
        $sort: sort
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
    ])

    return {
      count: count ? count : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: resultEvent,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listInvestorProviderByKey = async (data: IListInvestorProviderByKey) => {
  try {
    const foundKey = await InvestorKeyModel.findOne({
      key: data.key,
    }).select({
      _id: 1,
      profileOwner: 1,
      project: 1
    }).populate({
      path: 'profileOwner',
      select: '_id role address image name email'
    }).lean()

    if (!foundKey) {
      throw `Key is not found`
    }

    const result = await InvestorProviderModel
      .find({ project: ObjectId(foundKey.project), active: true })
      .select({
        _id: 1,
        title: 1,
        project: 1,
        message: 1,
      })
      .lean()

    return {
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createInvestorProvider,
  updateInvestorProvider,
  listInvestorProvider,
  detailInvestorProvider,
  listAllInvestorProviderEventByProject,
  listInvestorProviderByKey
}
