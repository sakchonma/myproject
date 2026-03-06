import ProfileModel from "../../models/profile"
import ProjectModel from "../../models/project"
import InvestorKeyModel from "../../models/investorKey"
import InvestorEventProjectModel from "../../models/investorEventProject"
import InvestorInfoModel from "../../models/investorInfo"
import InvestorProviderModel from "../../models/investorProvider"

import {
  IInviteInvestor,
  IListInvestor,
  IQueryListInvestor,
  IDetailInvestor,
  IListInvestorEventByOwner,
  IUpdateStatusInvestorProvider,
  IDetailInvestorEventByOwner,
  IApproveInvestorOwner,
  IPinInvestorEventOwner,
  IDetailInvestorProvider,
  IListInvestorProvider,
  IPinInvestorProviderOwner,
  IUpdateIsDoneInvestorProviderOwner,
  IListInvestorProviderRequest
} from "../../types/investor"
import {
  getUniqueInviteCode
} from "../../helpers/investor"
import { prepareQuery } from "../../helpers/query"
import { checkStatusProvider } from "../../utils/investor/owner"
import { sendMailToInvestor } from "../../helpers/mailTemple"
import {
  ROLE,
  TYPE_LIST,
  EVENT_FILTER,
  STATUS_PROVIDER,
} from '../../consts/investor'
import { FEATURE } from "../../consts/permission"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const inviteInvestor = async (data: IInviteInvestor) => {
  try {
    const profileData = await ProfileModel.findOne({
      address: data.address
    })
      .select({
        _id: 1,
        role: 1,
        address: 1,
        image: 1,
        name: 1,
        email: 1
      })

    if (!profileData) {
      throw `User with public address is not found`
    }

    const foundProject = await ProjectModel.findOne({
      _id: data.projectId,
      profile: profileData._id
    })
      .select({
        _id: 1,
        name: 1,
      }).lean()

    if (!foundProject) {
      throw `Project is not found`
    }

    const date = new Date().getTime()
    const codeInvite = await getUniqueInviteCode()

    const newInvestorKey: any = new InvestorKeyModel({
      key: codeInvite,
      investor: null,
      project: foundProject._id,
      profileOwner: profileData._id,
      active: true,
      createdAt: date,
      updatedAt: date
    })
    await newInvestorKey.save()
    await sendMailToInvestor(
      data.email.toString(),
      codeInvite,
      foundProject.name,
    )

    return {
      data: {
        key: newInvestorKey.key
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listInvestor = async (data: IListInvestor) => {
  try {
    let query: IQueryListInvestor = {}
    let page = 0
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }

    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address is not found`
    }

    const foundProject = await ProjectModel.findOne({
      _id: data.projectId,
      profile: profileData._id
    }).lean()

    if (!foundProject) {
      throw `Project is not found`
    }

    query.project = data.projectId

    if (
      data &&
      data.name
    ) {
      query.name = { '$regex': await prepareQuery(data.name), '$options': 'i' }
    }

    if (
      data &&
      data.investorAddress
    ) {
      query.addressWallet = data.investorAddress
    }

    if (
      data &&
      data.ownerApprove != undefined
    ) {
      query.ownerApprove = data.ownerApprove
    }

    if (
      data &&
      data.page
    ) {
      page = data.page
    }
    const limit = data.limit ? data.limit : 0;
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await InvestorInfoModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await InvestorInfoModel
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate({
        path: 'project',
        select: '_id name nameToken icon onChain'
      })
      .populate({
        path: 'profileInvestor',
        select: 'address image name'
      })
      .select({
        addressWallet: 1,
        name: 1,
        provide: 1,
        contacts: 1,
        information: 1,
        projectSuggestions: 1,
        emailVerification: 1,
        active: 1,
        ownerApprove: 1,
        profileInvestor: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
        project: 1,
        totalProvide: { $size: "$provide" },
      })
      .lean()

    if (result.length > 0) {
      for (let info = 0; info < result.length; info++) {
        let provideDone = 0
        for (let index = 0; index < result[info].provide.length; index++) {
          const foundEvent = await InvestorEventProjectModel.findOne({ provider: ObjectId(result[info].provide[index]), project: ObjectId(result[info].project._id), createdBy: result[info].profileInvestor._id })
          if (foundEvent) { provideDone += 1 }
        }
        result[info].provideDone = provideDone
      }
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

const updateIsDoneInvestorOwnerEvent = async (data: IUpdateIsDoneInvestorProviderOwner) => {
  try {
    const foundEventPin = await InvestorEventProjectModel.findOne({
      _id: data.eventId,
      provider: data.providerId,
    }).select({
      _id: 1,
      isDone: 1,
    }).lean()
    if (!foundEventPin) {
      throw `Event is not found.`
    }

    const dateTime = new Date().getTime()
    const investorEvent = await InvestorEventProjectModel.findOneAndUpdate({
      _id: data.eventId,
    }, {
      isDone: true,
      updatedAt: dateTime
    }, {
      new: true
    })

    return {
      data: investorEvent
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailInvestor = async (data: IDetailInvestor) => {
  try {
    const result = await InvestorInfoModel.aggregate(
      [
        {
          $match: {
            _id: ObjectId(data.investorInfoId.toString())
          }
        },
        {
          "$lookup":
          {
            "from": "projects",
            "let": { project_id: '$project' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $eq: ["$_id", "$$project_id"]
                  }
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
              { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "project"
          },
        },
        { "$unwind": { "path": "$project", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "permissions",
            "let": { profileInvestorId: '$profileInvestor' },
            pipeline: [
              {
                $match: {
                  "$expr": {
                    $and: [
                      { $eq: ["$profile", "$$profileInvestorId"] },
                      { $eq: ["$feature", FEATURE[3]] }
                    ]
                  }
                },
              },
              {
                "$lookup":
                {
                  "from": "profiles",
                  "localField": "representative",
                  "foreignField": "_id",
                  "as": "representative"
                }
              },
              { "$unwind": { "path": "$representative", "preserveNullAndEmptyArrays": true } },
              {
                $project: {
                  _id: 0,
                  representative: {
                    id: "$representative._id",
                    name: "$representative.name",
                    image: "$representative.image",
                    email: "$representative.email",
                  },
                }
              },
            ],
            "as": "permission"
          },
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "profileInvestor",
            "foreignField": "_id",
            "as": "profileInvestor"
          }
        },
        { "$unwind": { "path": "$profileInvestor", "preserveNullAndEmptyArrays": true } },
        {
          $project: {
            _id: 1,
            addressWallet: 1,
            name: 1,
            project: {
              "_id": "$project._id",
              "name": "$project.name",
              "nameToken": "$project.nameToken",
              "addressToken": "$project.addressToken",
              "view": "$project.view",
              "icon": "$project.icon",
              "onChain": { $ifNull: ["$project.onChainId.name", "$project.onChain"] },
              "exchange": "$project.exchange",
              "tags": "$project.tags",
              "startDate": { "$toLong": "$project.startDate" },
              "statusApprove": "$project.statusApprove",
            },
            profileInvestor: {
              _id: "$profileInvestor._id",
              role: "$profileInvestor.role",
              name: "$profileInvestor.name",
              image: "$profileInvestor.image",
              address: "$profileInvestor.address",
              email: "$profileInvestor.email",
            },
            contacts: 1,
            information: 1,
            projectSuggestions: 1,
            emailVerification: 1,
            active: 1,
            ownerApprove: 1,
            provide: 1,
            totalProvide: { $size: "$provide" },
            representative: { $ifNull: ["$permission.representative", []] },
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
          }
        }
      ]
    )

    if (result.length > 0) {
      let provideDone = 0
      for (let index = 0; index < result[0].provide.length; index++) {
        const foundEvent = await InvestorEventProjectModel.findOne({ provider: ObjectId(result[0].provide[index]), project: ObjectId(result[0].project._id), createdBy: result[0].profileInvestor._id })
        if (foundEvent) { provideDone += 1 }
      }
      result[0].provideDone = provideDone
      const totalProjectTnvestment: number = await InvestorInfoModel.countDocuments({ profileInvestor: ObjectId(result[0].profileInvestor._id) })
      result[0].totalProjectTnvestment = totalProjectTnvestment
    }

    return {
      data: result.length > 0 ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listInvestorEventByOwner = async (data: IListInvestorEventByOwner) => {
  try {
    const projectData = await ProjectModel.findOne({ _id: data.projectId }).select({ profile: 1 }).lean()
    if (!projectData) {
      throw `Project is not found`
    }
    const provideData = await InvestorProviderModel.findOne({ _id: data.provideId, project: data.projectId })
      .select({
        _id: 1,
        title: 1,
        message: 1,
        status: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" }
      }).lean()
    if (!provideData) {
      throw `Provide is not found`
    }
    if (data.userId.toString() != projectData.profile.toString()) {
      throw `You are not an owner of this project`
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
      data: { provider: provideData, event: resultEvent },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateStatusInvestorProvider = async (data: IUpdateStatusInvestorProvider) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `User with public address investor is not found`
    }
    if (!await checkStatusProvider(data.status)) {
      throw `statusApprove is wrong`;
    }
    const dateTime = new Date().getTime()
    const investorProvider = await InvestorProviderModel.findOneAndUpdate({
      _id: data.investorProviderId
    }, {
      status: data.status,
      updatedAt: dateTime,
    }, {
      new: true
    })
    if (data.status == STATUS_PROVIDER[2]) {
      await InvestorInfoModel.updateOne({
        profileInvestor: investorProvider.createdBy,
        project: investorProvider.project
      }, {
        $addToSet: { provide: data.investorProviderId },
        updatedAt: dateTime,
        updatedBy: profileData._id
      })
    }

    return {
      data:
      {
        _id: investorProvider._id,
        project: investorProvider.project,
        status: investorProvider.status,
        updatedAt: new Date(investorProvider.updatedAt).getTime()
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailInvestorEventByOwner = async (data: IDetailInvestorEventByOwner) => {
  try {
    const profileOwner = await ProfileModel.findOne({
      address: data.address
    }).select({
      _id: 1
    }).lean()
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
          "as": "profile"
        },
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "investor",
          "foreignField": "_id",
          "as": "profile"
        },
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
          profile: {
            _id: "$doc.profile._id",
            role: "$doc.profile.role",
            address: "$doc.profile.address",
            image: "$doc.profile.image",
            name: "$doc.profile.name",
            email: "$doc.profile.email",
          },
          provider: {
            _id: "$doc.investorprovider._id",
            message: "$doc.investorprovider.message",
            role: "$doc.investorprovider.role",
            status: "$doc.investorprovider.status",
            isUse: "$doc.investorprovider.isUse",
          },
          project: {
            "id": "$doc.project._id",
            "name": "$doc.project.name",
            "nameToken": "$doc.project.nameToken",
            "addressToken": "$doc.project.addressToken",
            "view": "$doc.project.view",
            "icon": "$doc.project.icon",
            "onChain": "$doc.project.onChain",
            "exchange": "$doc.project.exchange",
            "tags": "$doc.project.tags",
            "startDate": { $toLong: "$doc.project.startDate" },
            "statusApprove": "$doc.project.statusApprove",
            "profile": "$doc.project.profile"
          }
        }
      }
    ])

    if (profileOwner._id.toString() !== result[0].project.profile.toString()) {
      return {
        data: {}
      }
    }
    return {
      data: result.length > 0 ? result[0] : {},
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const approveInvestorOwner = async (data: IApproveInvestorOwner) => {
  try {
    const profileOwner = await ProfileModel.findOne({
      address: data.address
    }).select({
      _id: 1
    }).lean()
    if (!profileOwner) {
      throw `User with public address is not found.`
    }

    const findProject = await ProjectModel.findOne({
      _id: data.project,
      profile: profileOwner._id
    }).select({
      _id: 1
    }).lean()
    if (!findProject) {
      throw `Unable to approve because project is not found or ownership rights are invalid.`
    }

    const findInvestorInfo = await InvestorInfoModel.findOne({
      _id: data.investorInfo,
      project: data.project
    }).select({
      _id: 1,
      ownerApprove: 1,
    }).lean()
    if (!findInvestorInfo) {
      throw `Unable to approve because investorInfo is not found in this project.`
    }
    if (findInvestorInfo && findInvestorInfo.ownerApprove == true) {
      throw `This investorInfo is already approved.`
    }

    const dateTime = new Date().getTime()
    const investorInfo = await InvestorInfoModel.findOneAndUpdate({
      _id: data.investorInfo
    }, {
      ownerApprove: true,
      updatedAt: dateTime
    }, {
      new: true
    })

    return {
      data: investorInfo
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const pinInvestorOwnerEventOwner = async (data: IPinInvestorEventOwner) => {
  try {
    // Find project and check ownership
    const findProject = await ProjectModel.find({
      _id: data.projectId,
      profile: data.userId
    }).select({
      _id: 1
    }).lean()
    if (!findProject) {
      throw `Unable to pin because ownership rights is invalid.`
    }

    // Find provider by providerId to get isPin
    const foundEventPin = await InvestorEventProjectModel.findOne({
      _id: data.eventId,
    }).select({
      isPin: 1
    }).lean()
    if (!foundEventPin) {
      throw `Event is not found.`
    }

    // Update reverse isPin (true -> false | false -> true)
    const dateTime = new Date().getTime()
    const investorEvent = await InvestorEventProjectModel.findOneAndUpdate({
      _id: data.eventId,
    }, {
      isPin: !foundEventPin.isPin,
      updatedAt: dateTime
    }, {
      new: true
    })

    return {
      data: investorEvent
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailInvestorProviderOwner = async (data: IDetailInvestorProvider) => {
  try {
    const result = await InvestorProviderModel.findOne({ _id: data.investorProviderId })
      .select({
        _id: 1,
        investor: 1,
        project: 1,
        message: 1,
        role: 1,
        status: 1,
        createdBy: 1,
        updatedBy: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
      })
      .populate({
        path: 'project',
        select: 'name nameToken',
      })
      .lean()

    return {
      data: result ? result : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listInvestorProviderOwner = async (data: IListInvestorProvider) => {
  try {
    if (!TYPE_LIST.includes(data.type)) {
      throw `Invalid type`
    }

    if (!EVENT_FILTER.includes(data.eventStatus)) {
      throw `Invalid eventStatus`
    }

    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = (data.sort && data.sortBy) ? JSON.parse('{"' + data.sort + '":' + data.sortBy + '}')
      : data.sort ? JSON.parse('{"' + data.sort + '":1}')
        : { createdAt: -1 }

    let query: any = {}
    query.project = ObjectId(data.projectId)
    query.isUse = true
    query.active = true
    query.status = STATUS_PROVIDER[2]

    if (data.search) {
      query.title = { '$regex': await prepareQuery(data.search), '$options': 'i' }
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
    }

    let resultToCount = await InvestorProviderModel.aggregate([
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
        "$lookup":
        {
          "from": "investoreventprojects",
          "let": { provider_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$provider", "$$provider_id"]
                }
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
              $project: {
                _id: 1,
                link: 1,
                description: 1,
                isDone: 1,
                investor: {
                  "_id": 1,
                  "image": 1,
                  "name": 1
                },
              }
            }
          ],
          "as": "investoreventproject"
        },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          project: 1,
          message: 1,
          role: 1,
          status: 1,
          isUse: 1,
          isPin: 1,
          createdAt: { $toLong: "$createdAt" },
          updatedAt: { $toLong: "$updatedAt" },
          createdBy: {
            _id: "$createdBy._id",
            image: "$createdBy.image",
            name: "$createdBy.name",
            email: { $cond: [{ $eq: ['$role', ROLE[0]] }, "$createdBy.email", ""] },
          },
          event: {
            '$map': {
              'input': '$investoreventproject',
              'as': 'investoreventproject',
              'in': {
                _id: '$$investoreventproject._id',
                link: '$$investoreventproject.link',
                description: '$$investoreventproject.description',
                isDone: '$$investoreventproject.isDone',
                investor: '$$investoreventproject.investor._id',
              }
            }
          }
        }
      }
    ])

    let result = await InvestorProviderModel.aggregate([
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
        "$lookup":
        {
          "from": "investoreventprojects",
          "let": { provider_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$provider", "$$provider_id"]
                }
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
              $project: {
                _id: 1,
                link: 1,
                description: 1,
                isDone: 1,
                investor: {
                  "_id": 1,
                  "image": 1,
                  "name": 1,
                  "email": 1,
                },
              }
            }
          ],
          "as": "investoreventproject"
        },
      },
      {
        $sort: sort
      },
      {
        $project: {
          _id: 1,
          title: 1,
          project: 1,
          message: 1,
          role: 1,
          status: 1,
          isUse: 1,
          isPin: 1,
          createdAt: { $toLong: "$createdAt" },
          updatedAt: { $toLong: "$updatedAt" },
          createdBy: {
            _id: "$createdBy._id",
            image: "$createdBy.image",
            name: "$createdBy.name",
            email: { $cond: [{ $eq: ['$role', ROLE[0]] }, "$createdBy.email", ""] },
          },
          event: {
            '$map': {
              'input': '$investoreventproject',
              'as': 'investoreventproject',
              'in': {
                _id: '$$investoreventproject._id',
                link: '$$investoreventproject.link',
                description: '$$investoreventproject.description',
                isDone: '$$investoreventproject.isDone',
                investor: '$$investoreventproject.investor._id',
              }
            }
          },
          investorList: {
            '$map': {
              'input': '$investoreventproject',
              'as': 'investoreventproject',
              'in': {
                '_id': '$$investoreventproject.investor._id',
                'image': '$$investoreventproject.investor.image',
                'name': '$$investoreventproject.investor.name',
                'email': '$$investoreventproject.investor.email',
              }
            }
          }
        }
      }
    ])

    if (result.length > 0) {
      for (let index = 0; index < result.length; index++) {
        // Filter unique investor
        if (result[index].investorList.length > 0) {
          const uniqueInvestor = result[index].investorList.filter((obj, index, self) => {
            if (obj._id !== undefined) {
              return index === self.findIndex((t) => t._id.toString() === obj._id.toString());
            } else {
              return true;
            }
          })
          result[index].investorList = uniqueInvestor
        }
        // Filter event done
        const isDone = result[index].event.length > 0 ? result[index].event.every(e => e.isDone == true) : false
        result[index].isDone = isDone
        if (data.eventStatus == EVENT_FILTER[0]) {
          continue;
        } else if (data.eventStatus == EVENT_FILTER[1]) {
          if (isDone == true) {
            result.splice(index, 1)
            index--
          }
        } else {
          if (isDone == false) {
            result.splice(index, 1)
            index--
          }
        }
      }
      result = result.slice(skip, skip + limit)
    }

    if (resultToCount.length > 0) {
      for (let index = 0; index < resultToCount.length; index++) {
        const isDone = resultToCount[index].event.length > 0 ? resultToCount[index].event.every(e => e.isDone == true) : false
        resultToCount[index].isDone = isDone
        if (data.eventStatus == EVENT_FILTER[0]) {
          continue;
        } else if (data.eventStatus == EVENT_FILTER[1]) {
          if (isDone == true) {
            resultToCount.splice(index, 1)
            index--
          }
        } else {
          if (isDone == false) {
            resultToCount.splice(index, 1)
            index--
          }
        }
      }
    }

    return {
      count: resultToCount.length,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const pinInvestorOwnerProviderOwner = async (data: IPinInvestorProviderOwner) => {
  try {
    // Find project and check ownership
    const findProject = await ProjectModel.find({
      _id: data.projectId,
      profile: data.userId
    }).select({
      _id: 1
    }).lean()
    if (!findProject) {
      throw `Unable to pin because ownership rights is invalid.`
    }

    // Find provider by providerId to get isPin
    const foundProviderPin = await InvestorProviderModel.findOne({
      _id: data.providerId,
      project: data.projectId,
    }).select({
      isPin: 1
    }).lean()
    if (!foundProviderPin) {
      throw `Provide is not found.`
    }

    // Update reverse isPin (true -> false | false -> true)
    const dateTime = new Date().getTime()
    const investorEvent = await InvestorProviderModel.findOneAndUpdate({
      _id: data.providerId,
    }, {
      isPin: !foundProviderPin.isPin,
      updatedAt: dateTime
    }, {
      new: true
    })

    return {
      data: investorEvent
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listInvestorProviderRequestOwner = async (data: IListInvestorProviderRequest) => {
  try {
    if (!STATUS_PROVIDER.includes(data.status)) {
      throw `Invalid status`
    }

    if (!EVENT_FILTER.includes(data.eventStatus)) {
      throw `Invalid eventStatus`
    }
    const projectData = await ProjectModel.findOne({ _id: data.projectId }).select({ profile: 1 }).lean()
    if (!projectData) {
      throw `Project is not found`
    }

    const checkInvestorInProject = await InvestorInfoModel.findOne({ _id: ObjectId(data.investorId), project: ObjectId(data.projectId) })
    if (!checkInvestorInProject) {
      throw `Investor is not found`
    }

    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = (data.sort && data.sortBy) ? JSON.parse('{"' + data.sort + '":' + data.sortBy + '}')
      : data.sort ? JSON.parse('{"' + data.sort + '":1}')
        : { createdAt: -1 }

    let query: any = {}
    query.createdBy = ObjectId(checkInvestorInProject.profileInvestor)
    query.project = ObjectId(data.projectId)
    query.isUse = true
    query.active = true
    query.status = data.status

    if (data.search) {
      query.title = { '$regex': await prepareQuery(data.search), '$options': 'i' }
    }

    const count: number = await InvestorProviderModel.countDocuments(query)

    let result = await InvestorProviderModel.aggregate([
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
        "$lookup":
        {
          "from": "investoreventprojects",
          "let": { provider_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$provider", "$$provider_id"]
                }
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
              $project: {
                _id: 1,
                link: 1,
                description: 1,
                isDone: 1,
                investor: {
                  "_id": 1,
                  "image": 1,
                  "name": 1
                },
              }
            }
          ],
          "as": "investoreventproject"
        },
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
          title: 1,
          project: 1,
          message: 1,
          role: 1,
          status: 1,
          isUse: 1,
          isPin: 1,
          createdAt: { $toLong: "$createdAt" },
          updatedAt: { $toLong: "$updatedAt" },
          createdBy: {
            _id: "$createdBy._id",
            image: "$createdBy.image",
            name: "$createdBy.name",
            email: { $cond: [{ $eq: ['$role', ROLE[0]] }, "$createdBy.email", ""] },
          },
          event: {
            '$map': {
              'input': '$investoreventproject',
              'as': 'investoreventproject',
              'in': {
                _id: '$$investoreventproject._id',
                link: '$$investoreventproject.link',
                description: '$$investoreventproject.description',
                isDone: '$$investoreventproject.isDone',
                investor: {
                  '_id': '$$investoreventproject.investor._id',
                  'image': '$$investoreventproject.investor.image',
                  'name': '$$investoreventproject.investor.name',
                }
              }
            }
          }
        }
      }
    ])

    if (result.length > 0) {
      for (let index = 0; index < result.length; index++) {
        const isDone = result[index].event.length > 0 ? result[index].event.every(e => e.isDone == true) : false
        result[index].isDone = isDone
        if (data.eventStatus == EVENT_FILTER[0]) {
          continue;
        } else if (data.eventStatus == EVENT_FILTER[1]) {
          if (isDone == true) {
            result.shift()
          }
        } else {
          if (isDone == false) {
            result.shift()
          }
        }
      }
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

export {
  inviteInvestor,
  listInvestor,
  detailInvestor,
  listInvestorEventByOwner,
  updateStatusInvestorProvider,
  detailInvestorEventByOwner,
  approveInvestorOwner,
  pinInvestorOwnerEventOwner,
  detailInvestorProviderOwner,
  listInvestorProviderOwner,
  pinInvestorOwnerProviderOwner,
  updateIsDoneInvestorOwnerEvent,
  listInvestorProviderRequestOwner
}