import InvestorInfoModel from "../../models/investorInfo"
import InvestorKeyModel from "../../models/investorKey"
import ProfileModel from "../../models/profile"
import InvestorProviderModel from "../../models/investorProvider"
import InvestorEventProjectModel from "../../models/investorEventProject"
import ProjectModel from "../../models/project"
import {
  ICreateInvestorInfo,
  IUpdateInvestorInfo,
  IDetailInvestorInfo
} from "../../types/investorInfo"
import {
  checkTypeSocial
} from "../../utils/investor/investorInfo"
import { FEATURE } from "../../consts/permission"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createInvestorInfo = async (data: ICreateInvestorInfo) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (!await checkTypeSocial(data.contacts)) {
      throw `TypeSocial is wrong`
    }

    const foundKey = await InvestorKeyModel.findOne({
      key: data.key,
      active: true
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

    for (let index = 0; index < data.provide.length; index++) {
      const checkProvider = await InvestorProviderModel.findOne({
        _id: data.provide[index]
      }).select({
        _id: 1
      }).lean()
      if (!checkProvider) {
        throw `One of provide id in array is not found`
      }
    }
    const checkProject = await ProjectModel.findOne({
      _id: foundKey.project,
    }).select({ _id: 1, profile: 1 }).lean()

    if (!checkProject) {
      throw `Invalid key`
    }

    if (checkProject && (checkProject.profile.toString() == profileData._id.toString())) {
      throw `You are an owner of this project`
    }

    const checkAddressDup = await InvestorInfoModel.findOne({
      project: foundKey.project,
      addressWallet: data.addressWallet
    })
    if (checkAddressDup) {
      throw "This investor address already exists."
    }

    const checkEmailDup = await InvestorInfoModel.findOne({
      project: foundKey.project,
      emailVerification: data.emailVerification
    })
    if (checkEmailDup) {
      throw "This investor email already exists."
    }

    const newInfo: any = new InvestorInfoModel({
      addressWallet: data.addressWallet,
      name: data.name,
      project: foundKey.project,
      profileInvestor: profileData._id,
      profileOwner: foundKey.profileOwner._id,
      contacts: data.contacts,
      information: data.information,
      suggestions: data.suggestions,
      emailVerification: data.emailVerification,
      provide: data.provide,
      createdBy: profileData._id,
      updatedBy: profileData._id,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newInfo.save()

    await InvestorKeyModel.findOneAndUpdate({
      _id: foundKey._id
    }, {
      investor: newInfo._id,
      active: false,
      updatedAt: dateTime
    }, {
      new: true
    })

    return {
      data: {
        ...newInfo._doc,
        message: 'The investor was created successfully.'
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateInvestorInfo = async (data: IUpdateInvestorInfo) => {
  try {

    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (!await checkTypeSocial(data.contacts)) {
      throw `TypeSocial is wrong`
    }
    const checkInvestorInfo = await InvestorInfoModel.findOne({ _id: data.investorInfoId, profileInvestor: profileData._id })
    if (!checkInvestorInfo) {
      throw `InvestorInfo is not found!`
    }
    const dateTime = new Date().getTime()
    const updateData: any = await InvestorInfoModel.findOneAndUpdate({
      _id: data.investorInfoId
    }, {
      addressWallet: data.addressWallet,
      name: data.name,
      contacts: data.contacts,
      information: data.information,
      suggestions: data.suggestions,
      emailVerification: data.emailVerification,
      updatedBy: profileData._id,
      updatedAt: dateTime
    }, {
      new: true
    })

    return {
      data: {
        _id: updateData._id,
        addressWallet: data.addressWallet,
        name: data.name,
        contacts: data.contacts,
        information: data.information,
        suggestions: data.suggestions,
        emailVerification: data.emailVerification,
        updatedAt: new Date(updateData.updatedAt).getTime()
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailInvestorInfo = async (data: IDetailInvestorInfo) => {
  try {
    const result = await ProfileModel.aggregate([
      {
        $match: {
          _id: ObjectId(data.userId.toString())
        }
      },
      {
        "$lookup":
        {
          "from": "investorinfos",
          "localField": "_id",
          "foreignField": "profileInvestor",
          "as": "investorinfo"
        }
      },
    ])

    if (result.length == 0) {
      throw 'Profile is not found'
    }
    let totalProvide = 0
    let provideDone = 0
    if (result[0].investorinfo.length > 0) {
      for (let index = 0; index < result[0].investorinfo.length; index++) {
        totalProvide += result[0].investorinfo[index].provide.length
        for (let j = 0; j < result[0].investorinfo[index].provide.length; j++) {
          const foundEvent = await InvestorEventProjectModel.findOne({ provider: ObjectId(result[0].investorinfo[index].provide[j]), createdBy: ObjectId(data.userId.toString()) })
          if (foundEvent) { provideDone += 1 }
        }
      }
    }

    const dataToReturn = {
      _id: result[0]._id,
      name: result[0].name,
      email: result[0].email,
      image: result[0].image,
      address: result[0].address,
      totalProjectTnvestment: result[0].investorinfo ? result[0].investorinfo.length : 0,
      totalProvide: totalProvide,
      provideDone: provideDone,
    }

    return {
      data: dataToReturn
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createInvestorInfo,
  updateInvestorInfo,
  detailInvestorInfo
}