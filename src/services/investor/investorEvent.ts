import ProfileModel from "../../models/profile"
import ProjectModel from "../../models/project"
import InvestorProviderModel from "../../models/investorProvider"
import InvestorInfoModel from "../../models/investorInfo"
import {
  ICreateInvestorEvent,
  IDetailInvestorEvent,
  IListInvestorEvent,
  IUpdateInvestorEvent
} from "../../types/investorEvent"
import InvestorEventProjectModel from "../../models/investorEventProject"
import { ROLE } from "../../consts/profile"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createInvestorEvent = async (data: ICreateInvestorEvent) => {
  try {
    // Find project and check ownership
    const findProject = await ProjectModel.find({
      _id: data.project,
    }).select({
      _id: 1
    }).lean()
    if (!findProject) {
      throw `Project is not found.`
    }

    // Find provider by providerId to get isPin
    const foundProviderPin = await InvestorProviderModel.findOne({
      _id: data.provider,
      project: data.project,
    }).select({
      isPin: 1
    }).lean()
    if (!foundProviderPin) {
      throw `Provide is not found.`
    }

    const profileData = await ProfileModel.findOne({
      address: data.address,
    })
    if (!profileData) {
      throw `Your role must be an investor`
    }

    const investorData = await InvestorInfoModel.findOne({
      project: data.project,
      $or: [
        {
          profileInvestor: profileData._id,
          ownerApprove: true
        },
        { profileOwner: profileData._id }
      ]
    }).select({ _id: 1 }).lean()
    if (!investorData) {
      throw `You are not an investor of this project`
    }

    const dateTime = new Date().getTime()
    const newInvestorEvent: any = new InvestorEventProjectModel({
      investor: profileData._id,
      project: data.project,
      link: data.link,
      description: data.description,
      provider: data.provider,
      createdAt: dateTime,
      updatedAt: dateTime,
      createdBy: profileData._id,
      updatedBy: profileData._id
    })
    await newInvestorEvent.save()

    return {
      data: { data: newInvestorEvent }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateInvestorEvent = async (data: IUpdateInvestorEvent) => {
  try {
    const profileData = await ProfileModel.findOne({
      address: data.address,
    }).lean()
    if (!profileData) {
      throw `User with public address role investor is not found`
    }

    const investorProfile = await InvestorEventProjectModel.findOne({
      _id: data.investorEvent,
      investor: profileData._id
    })
    if (!investorProfile) {
      if (!profileData) {
        throw `can't fix because not the owner event.`
      }
    }
    const dateTime = new Date().getTime()
    const investorEvent = await InvestorEventProjectModel.findOneAndUpdate({
      _id: data.investorEvent
    }, {
      project: data.project,
      eventType: data.eventType,
      link: data.link,
      description: data.description,
      provider: data.provider,
      active: data.active,
      updatedAt: dateTime,
      updatedBy: profileData._id
    }, {
      new: true
    })

    return {
      data: { data: investorEvent }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailInvestorEvent = async (data: IDetailInvestorEvent) => {
  try {
    const result = await InvestorEventProjectModel.aggregate([
      {
        $match: {
          _id: ObjectId(data.event)
        }
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "investor",
          "foreignField": "_id",
          "as": "investor"
        },
      },
      { "$unwind": { "path": "$investor", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "investorproviders",
          "localField": "provider",
          "foreignField": "_id",
          "as": "investorprovider"
        }
      },
      { "$unwind": { "path": "$investorprovider", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "updatedBy",
          "foreignField": "_id",
          "as": "updatedBy"
        },
      },
      { "$unwind": { "path": "$updatedBy", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          'investorprovider.active': true
        }
      },
      {
        $group: {
          _id: '$investorprovider',
          doc: { $first: '$$ROOT' },
        }
      },
      {
        $project: {
          _id: 0,
          id: "$doc._id",
          eventType: "$doc.eventType",
          link: "$doc.link",
          description: "$doc.eventType",
          tokenAddress: "$doc.description",
          createdAt: { $toLong: "$doc.createdAt" },
          investor: {
            _id: "$doc.investor._id",
            image: "$doc.investor.image",
            name: "$doc.investor.name",
            email: "$doc.investor.email",
          },
          updatedBy: {
            _id: "$doc.updatedBy._id",
            image: "$doc.updatedBy.image",
            name: "$doc.updatedBy.name",
            email: "$doc.updatedBy.email",
          },
          provider: {
            _id: "$doc.investorprovider._id",
            title: "$doc.investorprovider.title",
            message: "$doc.investorprovider.message",
            role: "$doc.investorprovider.role",
            status: "$doc.investorprovider.status",
            isUse: "$doc.investorprovider.isUse",
            active: "$doc.investorprovider.active",
          },
        }
      }
    ])

    return {
      data: result.length > 0 ? result[0] : {},
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listInvestorEvent = async (data: IListInvestorEvent) => {
  try {
    let query: any = {}
    const page = data.page ? data.page : 0
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }
    if (data.projectId) {
      query.project = data.projectId
    }
    if (data.eventType) {
      query.eventType = data.eventType
    }

    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const countDoc = await InvestorEventProjectModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "investorproviders",
          "localField": "provider",
          "foreignField": "_id",
          "as": "investorprovider"
        }
      },
      { "$unwind": { "path": "$investorprovider", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          'investorprovider.active': true
        }
      },
      {
        $count: "total"
      }
    ])
    const count: number = countDoc.length > 0 ? countDoc[0].total : 0

    const result = await InvestorEventProjectModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "investorproviders",
          "localField": "provider",
          "foreignField": "_id",
          "as": "investorprovider"
        }
      },
      { "$unwind": { "path": "$investorprovider", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          'investorprovider.active': true
        }
      },
      {
        $project: {
          _id: 1,
          eventType: 1,
          link: 1,
          description: 1,
          tokenAddress: 1,
          project: 1,
          profile: 1,
          createdAt: { $toLong: "$createdAt" },
          provider: {
            _id: "$investorprovider._id",
            message: "$investorprovider.message",
            role: "$investorprovider.role",
            status: "$investorprovider.status",
            isUse: "$investorprovider.isUse",
          },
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
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createInvestorEvent,
  updateInvestorEvent,
  detailInvestorEvent,
  listInvestorEvent
}
