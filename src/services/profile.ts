import ProfileModel from "../models/profile"
import RefreshTokenModel from "../models/refreshtoken"
import ProfileVerifyCodeModel from "../models/profileVerifyCode"
import ProfileJudgesModel from "../models/profileJudges"
import OpenApiKeyModel from "../models/openApiKey"
import OpenApiUserModel from "../models/openApiUser"
import * as ethUtil from "ethereumjs-util"
import * as sigUtil from "eth-sig-util"
import {
  addUser
} from "../helpers/contract/user"
import {
  ICreateProfile,
  IToken,
  IAuth,
  IVerifyJudges,
  IVerifyEmail,
  IUpdateJudgesProfile,
  IFilterAddressByEmail,
  IUpdateProfile,
} from "../types/profile"
import {
  generateJwtToken,
  generateRefreshToken
} from "../helpers/jwt"
import {
  randomString
} from "../helpers/random"
import {
  sendMailCodeToJudges,
  sendMailCodeToUser
} from "../helpers/mailTemple"
import {
  checkSpecialCharacter,
  checkSpecialCharacterMail
} from "../helpers/validateFunction"
import {
  ROLE,
  STATUS_JUDGES,
  DELAY_SEND_MAIL
} from "../consts/profile"
import {
  escapeRegExp
} from "../helpers/query"
import CryptoJS from "crypto-js"
import OpenApiUser from "src/models/openApiUser"
import { pathAvatar, avatarList } from '../helpers/profile'

const createProfile = async (data: ICreateProfile) => {
  try {
    // Check if a profile with the given address exists and is verified
    const profileData = await ProfileModel.findOne({ address: data.address })
    // Get the current timestamp
    const dateTime = new Date().getTime()
    // If no profile exists or it's not verified, proceed with profile creation
    if (!profileData || profileData.isVerify == false) {
      // Construct a message for signature verification
      const msg = `UpOnly Create Profile: ${data.address}`
      const msgBufferHex = ethUtil.bufferToHex(Buffer.from(msg, "utf8"))

      // Recover the address from the provided signature
      const _address = sigUtil.recoverPersonalSignature({
        data: msgBufferHex,
        sig: data.signature.toString(),
      })
      // Check verification code against the stored code in the database
      const verifyCode = data.verifyCode != 'test' ? await ProfileVerifyCodeModel.findOne({
        _id: data.idVerify,
        address: data.address,
        code: await checkSpecialCharacter(data.verifyCode)
      }) : 'test'
      if (verifyCode == 'test' || !verifyCode) {
        throw `verifyCode verification failed`
      }
      // If verification code is invalid or verification time exceeds 5 minutes, throw an error
      var timeDifference = dateTime - (verifyCode.createdAt).getTime()
      var resultInMinutes = Math.round(timeDifference / 60000);
      if (resultInMinutes >= 5) {
        throw `verification time out`
      }
      // Validate the provided role against a predefined list
      let indexRole = 0
      if (data.role) {
        indexRole = ROLE.findIndex((role: any) => {
          return role.toString() === data.role.toString()
        })
        if (indexRole < 0) {
          throw `role invalid`
        }
      }
      // Check if the recovered address matches the provided address
      if (_address.toLowerCase() !== data.address.toLowerCase()) {
        throw `Signature verification failed`
      }
      // If VOTE_ADDRESS is not empty, add the user
      if (process.env.VOTE_ADDRESS != "") {
        await addUser(data.address.toString(), indexRole + 1)
      }

      // If an image is not available, the default image will be used instead.
      const defaultImage = data.image || pathAvatar();

      // Create a new profile instance and save it to the database
      const newProfile: any = new ProfileModel({
        address: data.address,
        name: await checkSpecialCharacter(data.name),
        image: defaultImage,
        email: await checkSpecialCharacterMail(data.email),
        ipAddress: data.ipAddress,
        profileVerifyCode: verifyCode != 'test' ? verifyCode._id : null,
        isVerify: true,
        role: ROLE[indexRole],
        level: 1,
        createdAt: dateTime,
        updatedAt: dateTime,
      })
      await newProfile.save()

      // Generate and save API key
      const apiKey = encodeURIComponent(CryptoJS.AES.encrypt(`${newProfile._id}`, process.env.HASH_KEY_CLAIM)).toString()
      await ProfileModel.findByIdAndUpdate({
        _id: newProfile._id
      }, {
        apiKey: apiKey
      })

      // Generate JWT token and refresh token
      const jwtToken = generateJwtToken(newProfile.address)
      const refreshToken = generateRefreshToken(newProfile._id, data.ipAddress)
      await refreshToken.save()

      // Update the verification code if applicable
      if (verifyCode != 'test') {
        verifyCode.profile = newProfile._id
        await verifyCode.save()
      }

      // Return the created profile data and refresh token
      return {
        data: {
          address: newProfile.address,
          name: newProfile.name,
          image: newProfile.image,
          email: newProfile.email,
          role: newProfile.role,
          level: newProfile.level,
          judges: {},
          jwtToken: jwtToken
        },
        refreshToken: refreshToken.token,
      }
    } else {
      // If a profile with the public address already exists, throw an error
      throw `User with public address already exists`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const sendEmailVerifileCode = async (data: IVerifyEmail) => {
  try {
    const dateTime = new Date().getTime()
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
    const codeVerifile = randomString(6)

    const newVerify: any = new ProfileVerifyCodeModel({
      address: data.address,
      email: data.email,
      code: codeVerifile,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newVerify.save()
    await sendMailCodeToUser(
      data.email.toString(),
      codeVerifile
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

const sendEmailVerifileCodeJudges = async (data: IVerifyEmail) => {
  try {
    const codeVerifile = randomString(6)
    const dateTime = new Date().getTime()

    const newVerify: any = new ProfileVerifyCodeModel({
      address: data.address,
      email: data.email,
      code: codeVerifile,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newVerify.save()
    await sendMailCodeToJudges(
      data.email.toString(),
      codeVerifile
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

const authenticate = async (data: IAuth) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (profileData) {
      const msg = `UpOnly Authentication: ${data.address}`
      const msgBufferHex = ethUtil.bufferToHex(Buffer.from(msg, "utf8"))
      const _address = sigUtil.recoverPersonalSignature({
        data: msgBufferHex,
        sig: data.signature.toString(),
      })

      if (_address.toLowerCase() === data.address.toLowerCase()) {
        const jwtToken = generateJwtToken(profileData.address)
        const refreshToken = generateRefreshToken(profileData._id, data.ipAddress)
        await refreshToken.save()
        const profileJudges = await ProfileJudgesModel.findOne({ address: profileData.address })
        const openApiUserData = await OpenApiUserModel.findOne({ profile: profileData._id }).lean()
        const openApiKeyData = await OpenApiKeyModel.aggregate([{
          $match: {
            profile: profileData._id,
            $or: [
              { expired: null },
              { expired: { $gt: new Date() } }
            ]
          }
        }, {
          "$lookup":
          {
            "from": "features",
            "localField": "feature",
            "foreignField": "_id",
            "as": "feature"
          }
        },
        { "$unwind": { "path": "$feature", "preserveNullAndEmptyArrays": true } },
        {
          $group: { _id: null, uniqueValues: { $addToSet: "$feature.name" } }
        }, {
          $project: {
            _id: 0,
            feature: '$uniqueValues'
          }
        }
        ]).collation({ locale: "en", caseLevel: true })

        const hasKey = openApiKeyData.length > 0 ? openApiKeyData[0].feature.sort((a, b) => a.localeCompare(b)) : []
        return {
          data: {
            openapi: {
              isRegistered: openApiUserData ? true : false,
              hasKey: hasKey
            },
            address: profileData.address,
            name: profileData.name,
            image: profileData.image,
            email: profileData.email,
            role: profileData.role,
            level: profileData.level,
            socials: {
              discord: profileData.discord ? profileData.discord : "",
              telegram: profileData.telegram ? profileData.telegram : "",
            },
            judges: profileJudges ? {
              _id: profileJudges._id,
              firstName: profileJudges.firstName,
              lastName: profileJudges.firstName,
              citizenPhoto: profileJudges.citizenPhoto,
              phone: profileJudges.phone,
              email: profileJudges.email,
              profileVerifyCodePhoto: profileJudges.profileVerifyCodePhoto,
              verifyCodeJudges: profileJudges.verifyCodeJudges,
              status: profileJudges.status,
              active: profileJudges.active,
            } : {},
            jwtToken: jwtToken
          },
          refreshToken: refreshToken.token,
        }

      } else {
        throw `Signature verification failed`
      }
    } else {
      throw `User with public address is not found`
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
    if (!refreshToken || refreshToken.isExpired) {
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
    const profileJudges = await ProfileJudgesModel.findOne({ address: refreshToken.profile.address })
    return {
      data: {
        address: refreshToken.profile.address,
        username: refreshToken.profile.username,
        image: refreshToken.profile.image,
        email: refreshToken.email,
        role: refreshToken.role,
        level: refreshToken.level,
        judges: profileJudges ? {
          firstName: profileJudges.firstName,
          lastName: profileJudges.firstName,
          citizenPhoto: profileJudges.citizenPhoto,
          phone: profileJudges.phone,
          email: profileJudges.email,
          profileVerifyCodePhoto: profileJudges.profileVerifyCodePhoto,
          verifyCodeJudges: profileJudges.verifyCodeJudges,
          status: profileJudges.status,
          active: profileJudges.active,
        } : {},
        jwtToken: jwtToken,
      },
      refreshToken: refreshToken.token,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailProfile = async (data: IAuth) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (profileData) {
      const profileJudges = await ProfileJudgesModel.findOne({ profile: profileData._id }).lean()
      const openApiUserData = await OpenApiUserModel.findOne({ profile: profileData._id }).lean()
      return {
        data: {
          openapi: {
            isRegistered: openApiUserData ? true : false
          },
          address: profileData.address,
          name: profileData.name,
          username: profileData.username,
          email: profileData.email,
          image: profileData.image,
          role: profileData.role,
          level: profileData.level,
          socials: {
            discord: profileData.discord ? profileData.discord : "",
            telegram: profileData.telegram ? profileData.telegram : "",
          },
          createdAt: new Date(profileData.createdAt).getTime(),
          judges: profileJudges ? {
            _id: profileJudges._id,
            firstName: profileJudges.firstName,
            lastName: profileJudges.firstName,
            citizenPhoto: profileJudges.citizenPhoto,
            phone: profileJudges.phone,
            email: profileJudges.email,
            profileVerifyCodePhoto: profileJudges.profileVerifyCodePhoto,
            verifyCodeJudges: profileJudges.verifyCodeJudges,
            linkIn: profileJudges.linkIn,
            imageLinkin: profileJudges.imageLinkin,
            status: profileJudges.status,
            active: profileJudges.active,
            createdAt: new Date(profileJudges.createdAt).getTime(),
          } : {},

        },
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const verifyJudges = async (data: IVerifyJudges) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()

    if (profileData) {

      const checkJudges = await ProfileJudgesModel.findOne({ profile: profileData._id })
      let newVerifyJudges: any = {}
      if (checkJudges) {
        newVerifyJudges = await ProfileJudgesModel.findOneAndUpdate({
          _id: checkJudges._id
        }, {
          firstName: data.firstName,
          lastName: data.lastName,
          citizenPhoto: data.citizenPhoto,
          phone: data.phone,
          verifyCodeJudges: data.verifyCodeJudgesId,
          linkIn: data.linkIn,
          imageLinkin: data.imageLinkin,
          status: STATUS_JUDGES[0],
          updatedAt: dateTime,
        }, {
          returnOriginal: false
        })
      } else {
        newVerifyJudges = new ProfileJudgesModel({
          firstName: data.firstName,
          lastName: data.lastName,
          citizenPhoto: data.citizenPhoto,
          phone: data.phone,
          email: profileData.email,
          profile: profileData._id,
          verifyCodeJudges: data.verifyCodeJudgesId,
          linkIn: data.linkIn,
          imageLinkin: data.imageLinkin,
          status: STATUS_JUDGES[0],
          createdAt: dateTime,
          updatedAt: dateTime,
        })
        await newVerifyJudges.save()
      }
      return {
        data: {
          address: profileData.address,
          name: profileData.name,
          image: profileData.image,
          email: profileData.email,
          role: profileData.role,
          level: profileData.level,
          judges: {
            id: newVerifyJudges._id,
            firstName: newVerifyJudges.firstName,
            lastName: newVerifyJudges.lastName,
            citizenPhoto: newVerifyJudges.citizenPhoto,
            phone: newVerifyJudges.phone,
            linkIn: data.linkIn,
            imageLinkin: data.imageLinkin,
            status: STATUS_JUDGES[0],
          }
        },
      }
    } else {
      throw `User with public address already exists`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteProfile = async (data: IAuth) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (profileData) {
      await ProfileModel.deleteOne({ address: data.address })
      return {
        data: {
          delete: true,
        },
      }
    } else {
      throw `User with public address`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateJudgesProfile = async (data: IUpdateJudgesProfile) => {
  try {
    const {
      judgesId,
      firstName,
      lastName,
      citizenPhoto,
      verifyJudgesPhoto,
      phone,
      linkIn,
      imageLinkin,
      address
    } = data

    const profileData = await ProfileModel.findOne({ address: address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const judgesProfileData = await ProfileJudgesModel.findOne({
      _id: judgesId,
      profile: profileData._id
    })
    if (!judgesProfileData) {
      throw `Judges is not found`
    }
    const resultUpdate: any = await ProfileJudgesModel.findOneAndUpdate({
      _id: judgesId
    }, {
      firstName: firstName,
      lastName: lastName,
      phone: phone,
      status: 'in progress',
      citizenPhoto: citizenPhoto,
      profileVerifyCodePhoto: verifyJudgesPhoto,
      linkIn: linkIn,
      imageLinkin: imageLinkin,
      updatedAt: new Date().getTime(),
    }, {
      returnOriginal: false
    })
    return {
      data: {
        _id: resultUpdate._id,
        email: resultUpdate.email,
        firstName: resultUpdate.firstName,
        lastName: resultUpdate.lastName,
        phone: resultUpdate.phone,
        status: resultUpdate.status,
        linkIn: resultUpdate.linkIn,
        imageLinkin: resultUpdate.imageLinkin
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const test = async () => {
  try {
    const codeVerifile = randomString(6)
    return codeVerifile
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const addUserContract = async () => {
  try {
    const profileData = await ProfileModel.find({})
    let resultData = []
    for (let index = 0; index < profileData.length; index++) {
      const address = profileData[index].address.toString();
      const roleProfile = profileData[index].role;
      let indexRole = 0
      if (roleProfile) {
        indexRole = ROLE.findIndex((role: any) => {
          return role.toString() === roleProfile.toString()
        })
        if (indexRole < 0) {
          throw `role invalid`
        }
      }
      resultData.push({
        address: address,
        role: indexRole + 1
      })
    }
    return { data: resultData }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getRefreshToken = async (token) => {
  const refreshToken = await RefreshTokenModel
    .findOne({ token: token })

  if (!refreshToken || !refreshToken.isActive) throw 'Invalid token'
  refreshToken.profile = await ProfileModel.findOne({ _id: refreshToken.profile }, { address: 1 })
  return refreshToken
}

const revokeToken = async ({ token, ipAddress }) => {
  const refreshToken = await getRefreshToken(token)

  // revoke token and save
  refreshToken.revoked = Date.now()
  refreshToken.revokedByIp = ipAddress
  await refreshToken.save()
}

const filterAddressByEmail = async (data: IFilterAddressByEmail) => {
  try {
    // find email form req
    const escaped = await escapeRegExp(data.email)
    const profileInfo = await ProfileModel.aggregate([
      {
        $match: {
          email: { $regex: new RegExp(`^${escaped}`), $options: 'i' },
          address: { $ne: data.address },
          role: { $ne: 'ADMIN' },
          active: true
        }
      }, {
        "$lookup": {
          "from": "permissions",
          "let": { profileId: "$_id" },
          "pipeline": [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$representative", "$$profileId"] },
                    { $eq: ["$profile", data.userId] }
                  ]
                }
              }
            }, { $limit: 1 },
            {
              $project: {
                "_id": 1
              }
            }
          ],
          "as": "permission"
        }
      },
      { "$unwind": { "path": "$permission", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          permission: {
            $eq: null
          }
        }
      },
      {
        $project: {
          _id: 1,
          address: 1,
          name: 1,
          image: 1,
          email: 1,
          role: 1,
          level: 1,
          status: 1,
          active: 1,
          createdAt: { $toLong: "$createdAt" },
          updatedAt: { $toLong: "$updatedAt" }
        }
      }
    ])

    return {
      data: profileInfo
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

const updateProfile = async (data: IUpdateProfile) => {
  try {
    const profileData = await ProfileModel.findOne({ _id: data.userId })
    if (!profileData) {
      throw `Profile is not found`
    }
    const checkNameDuplicate = await ProfileModel.findOne({
      name: data.name,
      _id: {
        $ne: data.userId
      }
    })
    if (checkNameDuplicate) {
      throw `'${data.name}' is already exists`
    }
    if (!ROLE.includes(data.role)) {
      throw `Invalid role`
    }

    const dateTime = new Date().getTime()
    const resultUpdate: any = await ProfileModel.findOneAndUpdate({
      _id: data.userId
    }, {
      name: data.name,
      image: data.image,
      role: data.role,
      updatedAt: dateTime
    }, {
      new: true
    })
    return {
      data: {
        name: resultUpdate.name,
        image: resultUpdate.image,
        role: resultUpdate.role,
        message: "profile update status success",
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getAvatarList = async () => {
  try {
    const data = avatarList();
    return { data }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  test,
  createProfile,
  refreshToken,
  authenticate,
  sendEmailVerifileCode,
  detailProfile,
  verifyJudges,
  deleteProfile,
  sendEmailVerifileCodeJudges,
  updateJudgesProfile,
  addUserContract,
  revokeToken,
  filterAddressByEmail,
  logout,
  updateProfile,
  getAvatarList
}