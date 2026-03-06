import CryptoJS from "crypto-js"
import { IClaimProject } from "../types/claimProject"
import Project from "../models/project"
import Profile from "../models/profile"
import ProjectTemp from "../models/projectTemp"
import ProjectClaim from "../models/projectClaim"
import { sendMailClaimToOwnerApprove } from "../helpers/mailTemple"
const claimProject = async (data: IClaimProject) => {
  try {
    const projectClaimInfo = await ProjectClaim.findOne({ hashKeyOwner: data.key })
    if (!projectClaimInfo) {
      throw `Not found hash key ${data.key}`
    }
    const decrypted = CryptoJS.AES.decrypt(
      decodeURIComponent(data.key.toString()), process.env.HASH_KEY_CLAIM,
      {
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      }
    )

    const strDecrypted = decrypted.toString(CryptoJS.enc.Utf8)
    const dateTime = new Date().getTime()
    const profileInfo = await Profile.findOne({ address: data.address })
    if (!profileInfo) {
      throw `Profile not found!`
    }

    const projectInfo = await Project.findOneAndUpdate({
      _id: strDecrypted,
      nameToken: data.nameToken
    }, {
      profile: profileInfo._id,
      updatedAt: dateTime
    }, {
      returnOriginal: false
    })
    if (!projectInfo) {
      throw `Can not update profile to project!`
    }

    const projectTempInfo = await ProjectTemp.findOneAndUpdate({
      project: strDecrypted
    }, {
      profile: profileInfo._id,
      updatedAt: dateTime
    }, {
      returnOriginal: false
    })
    if (!projectTempInfo) {
      throw `Can not update profile to projectTempInfo!`
    }

    const projectClaimUpdateInfo = await ProjectClaim.findOneAndUpdate({
      project: strDecrypted
    }, {
      profile: profileInfo._id,
      statusClaim: true,
      updatedAt: dateTime
    }, {
      returnOriginal: false
    })
    if (!projectClaimUpdateInfo) {
      throw `Can not update profile to projectTempInfo!`
    }

    await sendMailClaimToOwnerApprove(
      profileInfo.email.toString(),
      projectInfo.nameToken
    )
    return {
      data: {
        projectId: projectInfo._id,
        projectNameToken: projectInfo.nameToken,
        projectClaimId: projectClaimUpdateInfo._id,
        statusClaim: projectClaimUpdateInfo.statusClaim,
        projectTemp: projectTempInfo._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  claimProject
}