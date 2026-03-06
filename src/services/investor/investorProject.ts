import InvestorInfoModel from "../../models/investorInfo"
import ProfileModel from "../../models/profile"
import InvestorEventProjectModel from "../../models/investorEventProject"
import {
  IListInvestorProject,
  IDetailInvestorProject,
} from "../../types/investor"
import { prepareQuery } from "../../helpers/query"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listInvestorProject = async (data: IListInvestorProject) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    let query: any = {}
    let searchQuery: any = {
      projectName: data.projectName ? { '$regex': await prepareQuery(data.projectName), '$options': 'i' } : { '$regex': await prepareQuery(''), '$options': 'i' },
    }
    query.profileInvestor = profileData._id
    query.active = true

    if (
      data &&
      data.ownerApprove != undefined
    ) {
      query.ownerApprove = data.ownerApprove
    }

    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }

    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const count = await InvestorInfoModel.aggregate(
      [
        {
          $match: query
        },
        {
          "$lookup":
          {
            "from": "projects",
            "localField": "project",
            "foreignField": "_id",
            "as": "project"
          }
        },
        { "$unwind": { "path": "$project", "preserveNullAndEmptyArrays": true } },
        {
          $match: {
            "project.name": searchQuery.projectName
          }
        },
        {
          $count: "total"
        }
      ]
    )

    const result = await InvestorInfoModel.aggregate(
      [
        {
          $match: query
        },
        {
          "$lookup":
          {
            "from": "projects",
            "localField": "project",
            "foreignField": "_id",
            "as": "project"
          }
        },
        { "$unwind": { "path": "$project", "preserveNullAndEmptyArrays": true } },
        {
          $match: {
            "project.name": searchQuery.projectName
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
        {
          $project: {
            _id: 1,
            addressWallet: 1,
            name: 1,
            project: {
              "_id": "$project._id",
              "name": "$project.name",
              "icon": "$project.icon",
              "headerImg": "$project.headerImg",
              "thumbnail": "$project.thumbnail",
            },
            information: 1,
            projectSuggestions: 1,
            active: 1,
            ownerApprove: 1,
            provide: 1,
            totalProvide: { $size: "$provide" },
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
          }
        }
      ]
    )

    if (result.length > 0) {
      for (let info = 0; info < result.length; info++) {
        let provideDone = 0
        for (let index = 0; index < result[info].provide.length; index++) {
          const foundEvent = await InvestorEventProjectModel.findOne({ provider: ObjectId(result[info].provide[index]), project: ObjectId(result[info].project._id), createdBy: profileData._id, isDone: true })
          if (foundEvent) { provideDone += 1 }
        }
        result[info].provideDone = provideDone
      }
    }

    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailInvestorProject = async (data: IDetailInvestorProject) => {
  try {
    const result = await InvestorInfoModel.findOne({ _id: data.investorInfoId })
      .populate({
        path: 'project',
        select: '_id name icon headerImg thumbnail'
      })
      .select({
        _id: 1,
        addressWallet: 1,
        name: 1,
        information: 1,
        projectSuggestions: 1,
        ownerApprove: 1,
        provide: 1,
        profileInvestor: 1,
        contacts: 1,
        emailVerification: 1,
        totalProvide: { $size: "$provide" },
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
      })
      .lean()

    if (result.profileInvestor.toString() != data.userId.toString()) {
      throw "Permission is invalid"
    }

    if (result) {
      const profileImage = await ProfileModel.findOne({ _id: result.profileInvestor }).select({ image: 1 }).lean()
      result.image = profileImage ? profileImage.image : null
      let provideDone = 0
      for (let index = 0; index < result.provide.length; index++) {
        const foundEvent = await InvestorEventProjectModel.findOne({ provider: ObjectId(result.provide[index]), project: ObjectId(result.project._id), createdBy: result.profileInvestor })
        if (foundEvent) { provideDone += 1 }
      }
      result.provideDone = provideDone
    }

    return {
      data: result ? result : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listInvestorProject,
  detailInvestorProject
}