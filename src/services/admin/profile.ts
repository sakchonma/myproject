import parser from "ua-parser-js"
import ProfileModel from "../../models/profile"
import RefreshTokenModel from "../../models/refreshtoken"
import HistoryLogModel from "../../models/historyLog"
import {
  IToken,
  IAuthAdmin,
  IProfileUserAdminList,
  IPaginateProfileList,
} from "../../types/profile"
import {
  generateJwtToken,
  generateRefreshToken
} from "../../helpers/jwt"
import {
  checkCompare
} from "../../helpers/password"
import {
  listProfileAdminRes
} from "../../utils/profile"
import {
  ADMIN_ROLE,
  ACTIVITIES
} from "../../consts/profile"


const authenticate = async (data: IAuthAdmin) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (!ADMIN_ROLE.includes(profileData.role)) {
      throw `You don't have admin role.`
    }
    const ua = parser(data.userAgent)
    let history = {
      userId: profileData.userId,
      activities: ACTIVITIES.LOGIN,
      ip: data.ipAddress,
      application: ua.browser.name || ua.ua,
      os: ua.os.name,
      browserVersion: ua.browser.version,
      dataPost: null,
      statusCode: 200,
      status: false
    }
    if (!(await checkCompare(data.password, profileData.password))) {
      await HistoryLogModel.create(history)
      throw `password is wrong`
    }
    await HistoryLogModel.create({ ...history, status: true })
    const jwtToken = generateJwtToken(profileData.address)
    const refreshToken = generateRefreshToken(profileData._id, data.ipAddress)
    await refreshToken.save()
    return {
      data: {
        address: profileData.address,
        username: profileData.username,
        image: profileData.image,
        email: profileData.email,
        role: profileData.role,
        level: profileData.level,
        judges: {},
        jwtToken: jwtToken
      },
      refreshToken: refreshToken.token,
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const refreshToken = async (data: IToken) => {
  try {
    const refreshToken: any = await RefreshTokenModel.findOne({
      token: data.token,
    }).populate({
      path: "profile",
    })
    if (!refreshToken) {
      throw `refreshToken is not found`
    }
    const newRefreshToken = generateRefreshToken(
      refreshToken.profile._id,
      data.ipAddress
    )
    if (!newRefreshToken) {
      throw `generateRefreshToken is wrong`
    }
    refreshToken.revoked = new Date().getTime()
    refreshToken.revokedByIp = data.ipAddress
    refreshToken.replacedByToken = newRefreshToken.token

    await refreshToken.save()
    await newRefreshToken.save()

    const jwtToken = generateJwtToken(refreshToken.profile.address)
    return {
      data: {
        address: refreshToken.profile.address,
        username: refreshToken.profile.username,
        image: refreshToken.profile.image,
        email: refreshToken.email,
        role: refreshToken.role,
        level: refreshToken.level,
        judges: {},
        jwtToken: jwtToken,
      },
      refreshToken: refreshToken.token,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

// Project List Banner admin Services
const listProfileUserAdmin = async (data: IProfileUserAdminList) => {
  let page = 0

  const sort = JSON.parse('{"' + data.sort + '":-1}')
  let query: IPaginateProfileList = {}

  if (
    data &&
    data.page
  ) {
    page = data.page
  }

  const limit = data.limit
  const skip = page <= 1 ? 0 : ((page - 1) * limit)
  const selectProfile = {
    ipAddress: 0,
    password: 0,
    profileVerifyCode: 0,
  }

  if (data && data.active != null) query.active = data.active;
  if (data && data.isVerify != null) query.isVerify = data.isVerify;
  if (data && data.level) query.level = data.level;
  if (data && data.role) query.role = data.role;

  try {
    const count: number = await ProfileModel.countDocuments(query)
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await ProfileModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .select(selectProfile)
      .lean()
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await listProfileAdminRes(result) : [],
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const logout = async (data: IToken) => {
  try {
    const refreshToken: any = await RefreshTokenModel.findOne({
      token: data.token,
    }).lean()

    if (!refreshToken) {
      throw `refreshToken is not found`
    }
    const date = new Date().getTime()
    await RefreshTokenModel.findOneAndUpdate({
      token: data.token,
    }, {
      revoked: date,
      expires: date,
      revokedByIp: data.ipAddress
    })

    return {
      data: {
        message: "success"
      },
      refreshToken: '',
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  refreshToken,
  authenticate,
  listProfileUserAdmin,
  logout,
}