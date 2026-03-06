import OpenApiKeyModel from "../../models/openApiKey";
import FeatureModel from "../../models/feature";
import ProfileModel from "../../models/profile";
import ProfileVerifyCodeModel from "../../models/profileVerifyCode";
import OpenApiUserModel from "../../models/openApiUser";
import { DELAY_SEND_MAIL } from "../../consts/openApi"
import {
  IRegisterOpenApi,
  ISendMailVerifyCode,
  IDetailRegisterKey,
  IRegenerateKey,
  ISendMailVerifyCodeRegenerate,
  IGenerateKey,
  IUpdateKey,
} from "../../types/openApi"
import { randomString } from "../../helpers/random"
import { sendMailCodeOpenApi, sendMailVerifyCodeRegenerateOpenApi } from "../../helpers/mailTemple"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId
import { generateJwtTokenForOpenApi } from '../../helpers/jwt'

const registerOpenApi = async (data: IRegisterOpenApi) => {
  try {
    // Check if the user already has an OpenAPI key
    const checkOpenApiUser = await OpenApiUserModel.findOne({ profile: data.userId.toString() }).select({ _id: 1 }).lean()
    if (checkOpenApiUser) {
      throw `You already have an open api key.`
    }

    // Get the current timestamp
    const dateTime = new Date().getTime()

    // Retrieve user's profile data
    const profileData = await ProfileModel.findOne({ _id: data.userId.toString() }).select({ _id: 1, email: 1, address: 1 }).lean()

    // Find the latest profile verification code for validation
    const profileVerifyCodeData = await ProfileVerifyCodeModel.findOne({
      address: profileData.address.toString(),
      code: data.verifyCode,
      _id: data.idVerify,
    }).sort({ createdAt: -1 }).lean()

    // If no matching verification code is found, throw an error
    if (!profileVerifyCodeData) {
      throw `The details employed for your profile validation process are not correct.`
    }

    // Calculate the time difference between now and the code creation time
    var timeDifference = dateTime - (profileVerifyCodeData.createdAt).getTime()
    var resultInMinutes = Math.round(timeDifference / 60000);

    // If the verification process has timed out, throw an error
    if (resultInMinutes >= 5) {
      throw `verification time out`
    }

    // Create a new OpenAPI key document
    const newOpenApiUser: any = new OpenApiUserModel({
      profile: data.userId,
      createdAt: dateTime,
      updatedAt: dateTime
    })

    // Save the new OpenAPI key to the database
    await newOpenApiUser.save()

    await ProfileModel.findOneAndUpdate({
      _id: data.userId.toString()
    }, {
      isRegistered: true,
      updatedAt: new Date().getTime()
    })

    // Return information about the newly created OpenAPI key
    return {
      data: {
        description: "You have successfully registered for openApi.",
      }
    }
  } catch (error: any) {
    // Handle and rethrow any errors that occur during the process
    throw error.message ? error.message : error
  }
}

const sendMailVerifyCode = async (data: ISendMailVerifyCode) => {
  try {
    // Get the current timestamp
    const dateTime = new Date().getTime()

    // Retrieve user's profile data based on the provided userId
    const profileData = await ProfileModel.findOne({ _id: data.userId.toString() }).select({ _id: 1, email: 1, address: 1 }).lean()

    // Check if profile data or email is missing, and throw an error if so
    if (!profileData || !profileData.email) {
      throw `We were unable to retrieve your information from the system.`
    }

    // Check if there's a recent profile verification code
    const profileVerifyCodeData = await ProfileVerifyCodeModel.findOne({
      address: profileData.address.toString(),
      email: profileData.email.toString(),
    }).sort({ createdAt: -1 }).lean()

    // If a recent code is found, calculate the time left to send another code
    if (profileVerifyCodeData) {
      const diffTime = dateTime - profileVerifyCodeData.createdAt
      const timeLeft = DELAY_SEND_MAIL - diffTime

      // If the time left is greater than 0, throw an error with a waiting message
      if (timeLeft > 0) {
        throw `Please try again in ${Math.floor(timeLeft / 1000)} seconds`
      }
    }

    // Generate a random verification code
    const codeVerify = randomString(6)

    // Create a new profile verification code document
    const newVerify: any = new ProfileVerifyCodeModel({
      address: profileData.address,
      email: profileData.email,
      code: codeVerify,
      createdAt: dateTime,
      updatedAt: dateTime,
    })

    // Save the new verification code to the database
    await newVerify.save()

    // Send the verification code via email
    await sendMailCodeOpenApi(profileData.email.toString(), codeVerify)

    // Return information about the newly created verification code
    return {
      data: {
        idVerify: newVerify._id,
        description: "This One-Time Password (OTP) functions as an identity confirmation measure for users desiring to utilize the open API.",
      }
    }

  } catch (error: any) {
    // Handle and rethrow any errors that occur during the process
    throw error.message ? error.message : error
  }
}

const detailRegisterKey = async (data: IDetailRegisterKey) => {
  try {
    // Convert userId to a string
    const userId = data.userId.toString();
    // Check if the user already register
    const checkOpenApiUser = await OpenApiUserModel.findOne({ profile: userId }).select({ _id: 1 }).lean()
    if (!checkOpenApiUser) {
      // If not registered, throw an error
      throw `You have not registered openapi yet.`
    }

    let featureId = null;
    // Determine featureId based on the data.feature value
    if (data.feature == "All") {
      // If data.feature is "All," match any feature (not null)
      featureId = { $ne: null };
    } else {
      // If data.feature is not "All," search for the feature by name (case-insensitive)
      const featureName = new RegExp(`^${data.feature}$`, 'i');
      const featureData = await FeatureModel.findOne({ name: featureName }).select({ _id: 1 }).lean();
      featureId = featureData ? featureData._id : null;
    }

    // Perform an aggregation query on OpenApiKeyModel
    const result = await OpenApiKeyModel.aggregate([
      {
        $match: {
          profile: ObjectId(userId),
          feature: featureId,
        }
      },
      {
        $lookup: {
          from: "features",
          localField: "feature",
          foreignField: "_id",
          as: "feature"
        }
      },
      {
        $project: {
          feature: {
            $map: {
              input: "$feature",
              as: "feat",
              in: {
                _id: "$$feat._id",
                name: "$$feat.name"
              }
            }
          },
          _id: 1,
          callBack: 1,
          key: 1,
          expired: 1,
          type: 1,
          createdAt: { $toLong: "$createdAt" },
          updatedAt: { $toLong: "$updatedAt" },
        }
      }
    ]);

    return {
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const regenerateKey = async (data: IRegenerateKey) => {
  try {
    //Has registered before?
    const foundOpenApiKey = await OpenApiKeyModel.findOne({ profile: data.userId.toString(), _id: data.openApiId.toString() }).select({ _id: 1 }).lean()
    if (!foundOpenApiKey) {
      throw `Your open api key is not found.`
    }

    // Get the current timestamp
    const dateTime = new Date().getTime()

    //Generate open api key.
    const hashKeyOpenApi = generateJwtTokenForOpenApi(data.userId)
    const updateOpenApiKey = await OpenApiKeyModel.findOneAndUpdate({
      _id: foundOpenApiKey._id
    }, {
      key: hashKeyOpenApi,
      updatedAt: dateTime
    }, {
      new: true
    })

    return {
      data: {
        key: updateOpenApiKey.key,
        expired: updateOpenApiKey.expired,
        description: "It is imperative that this key remains confidential and be used only for system purposes UPO.",
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const sendMailVerifyCodeRegenerate = async (data: ISendMailVerifyCodeRegenerate) => {
  try {
    // Get the current timestamp
    const dateTime = new Date().getTime()

    // Retrieve user profile data by user ID
    const profileData = await ProfileModel.findOne({ _id: data.userId.toString() }).select({ _id: 1, email: 1, address: 1 }).lean()

    // Check if profile data exists and has an email
    if (!profileData || !profileData.email) {
      throw `We were unable to retrieve your information from the system.`
    }

    // Find the most recent profile verification code data
    const profileVerifyCodeData = await ProfileVerifyCodeModel.findOne({
      address: profileData.address.toString(),
      email: profileData.email.toString(),
    }).sort({ createdAt: -1 }).lean()

    // Check if a recent code was generated
    if (profileVerifyCodeData) {
      // Calculate the time difference between now and the previous code creation time
      const diffTime = dateTime - profileVerifyCodeData.createdAt
      const timeLeft = DELAY_SEND_MAIL - diffTime

      // If the time difference is less than the delay, throw an error
      if (timeLeft > 0) {
        throw `Please try again in ${Math.floor(timeLeft / 1000)} seconds`
      }
    }

    // Generate a new verification code
    const codeVerify = randomString(6)

    // Create a new verification code entry
    const newVerify: any = new ProfileVerifyCodeModel({
      address: profileData.address,
      email: profileData.email,
      code: codeVerify,
      createdAt: dateTime,
      updatedAt: dateTime,
    })

    // Save the new verification code data
    await newVerify.save()

    // Send an email containing the verification code
    await sendMailVerifyCodeRegenerateOpenApi(profileData.email.toString(), codeVerify)

    // Return an object with the new code's ID and a description
    return {
      data: {
        idVerify: newVerify._id,
        description: "This One-Time Password (OTP) functions as an identity confirmation measure for users desiring to utilize the open API.",
      }
    }

  } catch (error: any) {
    // Handle errors and rethrow with a message
    throw error.message ? error.message : error
  }
}

const getFeatures = async () => {
  try {

    const result = await FeatureModel.find({ isOpenApi: true }).select({ _id: 1, name: 1 })

    return {
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const generateKey = async (data: IGenerateKey) => {
  try {
    // Check if Feature is Exists
    const checkFeature = await FeatureModel.findOne({ _id: data.featureId.toString() }).select({ _id: 1 }).lean()
    if (!checkFeature) {
      throw `featureId is not found.`
    }
    // Check if the user already has an OpenAPI key
    const checkOpenApiKey = await OpenApiKeyModel.findOne({ profile: data.userId.toString(), feature: data.featureId.toString() }).select({ _id: 1 }).lean()
    if (checkOpenApiKey) {
      throw `You already have the key for this feature.`
    }

    // Get the current timestamp
    const dateTime = new Date().getTime()

    // Generate a JWT key for the OpenAPI
    const hashKeyOpenApi = generateJwtTokenForOpenApi(data.userId)

    // Generate a new ObjectId for the OpenAPI key
    const newOpenApiKeyId = new ObjectId()

    // Create a new OpenAPI key document
    const newOpenApiKey: any = new OpenApiKeyModel({
      _id: newOpenApiKeyId,
      profile: data.userId,
      key: hashKeyOpenApi,
      feature: data.featureId,
      limitPerSecond: 10,
      type: 0,
      expired: null,
      callBack: data.callBack,
      createdAt: dateTime,
      updatedAt: dateTime
    })

    // Save the new OpenAPI key to the database
    await newOpenApiKey.save()

    // Return information about the newly created OpenAPI key
    return {
      data: {
        key: newOpenApiKey.key,
        expired: newOpenApiKey.expired,
        description: "It is imperative that this key remains confidential and be used only for system purposes UPO.",
      }
    }
  } catch (error: any) {
    // Handle and rethrow any errors that occur during the process
    throw error.message ? error.message : error
  }
}

const updateKey = async (data: IUpdateKey) => {
  try {
    // Check if the user already has an OpenAPI key
    const checkOpenApiKey = await OpenApiKeyModel.findOne({ _id: data.openApiId.toString() }).select({ _id: 1, profile: 1 }).lean()
    if (!checkOpenApiKey) {
      throw `openApiId is not found.`
    }
    if (checkOpenApiKey && checkOpenApiKey.profile.toString() != data.userId.toString()) {
      throw `You are not an owner`
    }

    // Get the current timestamp
    const dateTime = new Date().getTime()

    // Update call back in openApiKey
    const result = await OpenApiKeyModel.findOneAndUpdate({
      _id: data.openApiId.toString()
    }, {
      callBack: data.callBack,
      updatedAt: dateTime
    }, {
      new: true
    })

    // Return information about the newly created OpenAPI key
    return {
      data: {
        key: result.key,
        expired: result.expired,
        callBack: result.callBack,
      }
    }
  } catch (error: any) {
    // Handle and rethrow any errors that occur during the process
    throw error.message ? error.message : error
  }
}

export {
  registerOpenApi,
  sendMailVerifyCode,
  detailRegisterKey,
  regenerateKey,
  sendMailVerifyCodeRegenerate,
  getFeatures,
  generateKey,
  updateKey,
}