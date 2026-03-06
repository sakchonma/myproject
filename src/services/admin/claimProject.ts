import { sendMailClaimToOwner } from "../../helpers/mailTemple"
import CryptoJS from "crypto-js"
import { ISendEmailClaim } from "../../types/claimProject"
import ProjectClaim from "../../models/projectClaim"
import Project from "../../models/project"

const sendEmailClaimToOwnerProject = async (data: ISendEmailClaim) => {
  try {
    const projectInfo = await Project.findById(data.project)
    if (!projectInfo) {
      throw `Project not found!`
    }
    const claimInfo = encodeURIComponent(await CryptoJS.AES.encrypt(data.project, process.env.HASH_KEY_CLAIM)).toString()
    const dateTime = new Date().getTime()

    const newProjectClaim: any = new ProjectClaim({
      project: data.project,
      email: data.email,
      hashKeyOwner: claimInfo,
      statusClaim: false,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newProjectClaim.save()
    await sendMailClaimToOwner(
      data.email.toString(),
      claimInfo,
      projectInfo.nameToken,
      projectInfo._id
    )
    return {
      data: {
        message: 'success',
        sendEmail: true,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  sendEmailClaimToOwnerProject,
}