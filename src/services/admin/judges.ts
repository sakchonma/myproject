import {
  IJudgesDetail,
  IJudgesProfileList,
  IQueryJudes,
  IUpadateStatusJudges
} from "../../types/judges"
import ProfileJudgesModel from "../../models/profileJudges"
import ProfileModel from "../../models/profile"
import ProfileVerifyCode from "../../models/profileVerifyCode"
import {
  JUDGESPROFILE_CONFIG
} from "../../consts/judges"
import {
  setJudgesProfile,
  checkApprove
} from "../../utils/judges"
import {
  verifyUser
} from "../../helpers/contract/user"
import { STATUS_JUDGES } from "../../consts/profile"
import { validateVoting } from "../../helpers/validateFunctionError"

const updateStatusJudges = async (data: IUpadateStatusJudges) => {
  try {
    const {
      judgesId,
      status
    } = data
    const profileJudgesData = await ProfileJudgesModel.findById(judgesId)
    if (!profileJudgesData) {
      throw `Not found Judges is id ${judgesId}`
    }
    if (profileJudgesData.status === status) {
      throw `This user judges has been ${profileJudgesData.status}.`
    }
    const dateTime = new Date().getTime()
    if (!await checkApprove(status)) {
      throw `This status ${status} does not exist in the system.`
    }

    const profileData = await ProfileModel.findById(profileJudgesData.profile)
    if (!profileData) {
      throw `Not found Profile`
    }
    if (process.env.VOTE_ADDRESS != "") {
      const verifyJudges: any = await verifyUser(profileData.address.toString())
      if (verifyJudges) {
        if (verifyJudges.status !== true) {
          await validateVoting(verifyJudges.message)
        }
      } else {
        throw `Smart contract ERROR!`
      }
    }
    const resultUpdate: any = await ProfileJudgesModel.findOneAndUpdate({
      _id: judgesId
    }, {
      status: status,
      updatedAt: dateTime
    }, {
      returnOriginal: false
    })

    if (status == STATUS_JUDGES[1]) {
      await ProfileModel.findOneAndUpdate({
        _id: resultUpdate.profile
      }, {
        isVerifyJudges: true,
        updatedAt: dateTime,
      })
    }
    return {
      data: {
        _id: resultUpdate._id,
        status: resultUpdate.status
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const judgesDetail = async (data: IJudgesDetail) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Not found your profile`
    }
    const judgesProfileData = await ProfileJudgesModel.findOne({
      profile: profileData._id
    }).populate({
      path: "profile",
    })
    if (!judgesProfileData) {
      throw `Data Not found`
    }
    const verifyCodeJudges = await ProfileVerifyCode.findById(judgesProfileData.verifyCodeJudges)
    return {
      data: {
        judgesId: judgesProfileData._id,
        profileId: judgesProfileData.profile ? judgesProfileData.profile._id : null,
        firstName: judgesProfileData.firstName,
        lastName: judgesProfileData.lastName,
        phone: judgesProfileData.phone,
        status: judgesProfileData.status,
        profilePhoto: profileData.image,
        citizenPhoto: judgesProfileData.citizenPhoto,
        email: judgesProfileData.email,
        linkIn: judgesProfileData.linkIn ? judgesProfileData.linkIn : null,
        imageLinkin: judgesProfileData.imageLinkin ? judgesProfileData.imageLinkin : null,
        verifyCodePhoto: judgesProfileData.profileVerifyCodePhoto,
        verifyCode: verifyCodeJudges.code,
        address: judgesProfileData.profile ? judgesProfileData.profile.address : null,
        role: judgesProfileData.profile ? judgesProfileData.profile.role : null,
        image: judgesProfileData.profile ? judgesProfileData.profile.image : null,
        createdAt: judgesProfileData.createdAt ? (new Date(judgesProfileData.profile.createdAt)).getTime() : null,
        updatedAt: (new Date(judgesProfileData.updatedAt)).getTime()
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const judgesProfileList = async (data: IJudgesProfileList) => {
  try {
    let query: IQueryJudes = {}
    let page = 0
    let sort = '-createdAt'

    if (
      data &&
      data.status
    ) {
      if (
        data.status === 'all'
      ) {
        query = {}
      } else {
        query.status = data.status
      }
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = JUDGESPROFILE_CONFIG.PAGE_LIMIT
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await ProfileJudgesModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await ProfileJudgesModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .populate({
        path: "profile",
      })
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setJudgesProfile(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  updateStatusJudges,
  judgesDetail,
  judgesProfileList
}