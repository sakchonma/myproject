import ProjectModel from "../../models/project"
import ProjectTempModel from "../../models/projectTemp"
import ProjectClaimModel from "../../models/projectClaim"
import ProfileVerifyCodeModel from "../../models/profileVerifyCode"
import {
  ICreateKYC,
  IClaimProject,
  IVerifyProject,
  ISendMailVerify
} from "../../types/claim"
import {
  STATUS_VERIFY
} from "../../consts/projectClaim"

import {
  DELAY_SEND_MAIL
} from "../../consts/profile"

import {
  randomString
} from "../../helpers/random"

import {
  sendMailVerifyClaimProject
} from "../../helpers/mailTemple"

const createKYC = async (data: ICreateKYC) => {
  try {
    const foundProject = await ProjectModel.findOne({
      _id: data.project
    })
      .select({ _id: 1 })
      .lean()

    if (!foundProject) {
      throw `Project is not found.`
    }

    const dateTime = new Date().getTime()
    const newKYC = new ProjectClaimModel({
      profile: data.userId,
      name: data.name,
      linkIn: data.linkIn,
      webProject: data.webProject,
      imageKyc: data.imageKyc,
      verifyCodeId: data.verifyCode,
      statusVerify: STATUS_VERIFY[2],
      project: data.project,
      statusClaim: false,
      email: data.email,
      hashKeyOwner: null,
      createdBy: data.userId,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newKYC.save()
    return {
      data: {
        message: 'The transaction has been successfully created. The admin will take some time to process.',
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const claimProject = async (data: IClaimProject) => {
  try {

    const foundProject = await ProjectModel.findOne({
      _id: data.projectId
    })
      .select({ _id: 1 })
      .lean()

    if (!foundProject) {
      throw `Project is not found.`
    }

    const foundProjectClaim = await ProjectClaimModel.findOne({
      _id: data.claimId,
      project: data.projectId,
      profile: data.userId,
      statusClaim: false,
      statusVerify: STATUS_VERIFY[0]
    })
      .select({ _id: 1 })
      .lean()

    if (!foundProjectClaim) {
      throw `Don't have permission.`
    }
    const date = new Date().getTime()

    //Update other projectClaim
    await ProjectClaimModel.updateMany({
      project: data.projectId,
      _id: {
        $ne: data.claimId
      },
      statusVerify: STATUS_VERIFY[0]
    }, {
      statusVerify: STATUS_VERIFY[4]
    })

    //Update ProjectTemp
    const updateProjectTemp = await ProjectTempModel.findOneAndUpdate({
      project: data.projectId,
      _id: {
        $ne: data.claimId
      }
    }, {
      profile: data.userId,
      updatedAt: date
    })

    if (!updateProjectTemp) {
      throw `Projecttemp is not found.`
    }

    //Update Project
    const updateProject = await ProjectModel.findOneAndUpdate({
      _id: data.projectId
    }, {
      profile: data.userId,
      isOwnerAdressKyc: true,
      updatedAt: date
    })

    if (!updateProject) {
      throw `Project is not found.`
    }

    const updateProjectClaim = await ProjectClaimModel.findOneAndUpdate({
      _id: data.claimId
    }, {
      statusClaim: true,
      updatedAt: date
    })

    if (!updateProjectClaim) {
      throw `Don't have permission.`
    }


    return {
      data: {
        message: 'The data has been updated successfully.',
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const verifyProject = async (data: IVerifyProject) => {
  try {

    const foundProjectClaim = await ProjectClaimModel.find({
      project: data.projectId,
      profile: data.userId
    })
      .sort({ createdAt: -1 })
      .limit(1)
      .select({
        statusVerify: 1,
        statusClaim: 1
      })
      .lean()
    if (foundProjectClaim.length == 0) {
      return {
        data: {
          statusVerify: STATUS_VERIFY[3],
          statusClaim: false
        }
      }
    }

    return {
      data: {
        statusVerify: foundProjectClaim[0].statusVerify,
        statusClaim: foundProjectClaim[0].statusClaim
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const sendMailVerify = async (data: ISendMailVerify) => {
  try {
    const dateTime = new Date().getTime()
    const foundProject = await ProjectModel.findOne({ _id: data.project }).select({ name: 1 }).lean()
    if (!foundProject) {
      throw 'Project is not found.'
    }
    const foundPreviousCode = await ProfileVerifyCodeModel.find({
      address: data.address
    }).sort({
      createdAt: -1
    }).select({
      createdAt: { $toLong: "$createdAt" }
    }).limit(1)
      .lean()

    if (foundPreviousCode.length > 0) {
      const diffTime = dateTime - foundPreviousCode[0].createdAt
      const timeLeft = DELAY_SEND_MAIL - diffTime
      if (timeLeft > 0) {
        throw `Please try again in ${Math.floor(timeLeft / 1000)} seconds`
      }
    }
    const codeVerify = randomString(6)

    const newVerify: any = new ProfileVerifyCodeModel({
      address: data.address,
      email: data.email,
      code: codeVerify,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newVerify.save()
    await sendMailVerifyClaimProject(
      data.name,
      foundProject.name,
      data.email.toString(),
      codeVerify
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

export {
  createKYC,
  claimProject,
  verifyProject,
  sendMailVerify
}
