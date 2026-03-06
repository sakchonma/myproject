import {
  ICreateServiceCharge,
  IUpdateServiceCharge,
  IUpdateActiveServiceCharge,
  IListAdminServiceCharge
} from "../../types/serviceCharge"
import StableCoinModel from "../../models/stableCoin"
import ServiceChargeModel from "../../models/serviceCharge"
import FeatureModel from "../../models/feature"
import EventModel from "../../models/event"
import { getContractAddress } from "../../helpers/marketplace"
import { FEATURES } from "../../consts/feature"
import {
  setTokenInfoContract
} from "../../helpers/contract/marketplace"
import {
  setTokenInfo
} from "../../helpers/contract/lending"
import {
  validateMarketplace,
  validateErrorMsg
} from "../../helpers/validateFunctionError"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createServiceCharge = async (data: ICreateServiceCharge) => {
  try {

    // Verify fees percentage
    if (data.creatorFee + data.serviceCharge > 100) {
      throw `The total of A and B must not exceed 100.`
    }

    // Verify feature
    const foundFeature = await FeatureModel.findOne({
      name: data.feature
    }).select({ name: 1 }).lean()
    if (!foundFeature) {
      throw `Feature does not exists.`
    }

    // Verify event
    const foundEvent = await EventModel.findOne({
      eventName: data.event
    }).select({ eventName: 1 }).lean()
    if (!foundEvent) {
      throw `Event does not exists.`
    }


    // Verify token
    const foundToken = await StableCoinModel.findOne({
      _id: data.token
    }).populate({
      path: 'chain',
      select: 'chainId'
    }).select({ addressCoin: 1, chain: 1 }).lean()
    if (!foundToken) {
      throw `Token does not exists.`
    }

    //Check duplicate token
    const foundDuplicate = await ServiceChargeModel.findOne({
      feature: foundFeature._id,
      event: foundEvent._id,
      token: foundToken._id
    }).select({ _id: 1 }).lean()
    if (foundDuplicate) {
      throw `The service fee already exists.`
    }
    if (foundFeature.name === FEATURES.MARKETPLACE) {
      //Get contractAddress from token
      const contractAddress = await getContractAddress(foundToken.chain.chainId)
      if (!contractAddress) {
        throw `This chain is not supported.`
      }
      const newFee = (data.creatorFee + data.serviceCharge) * 100

      // Call Smartcontract to set token.
      const isUpdatedSuccess: any = await setTokenInfoContract(foundToken.addressCoin, newFee, true, foundToken.chain._id, contractAddress)
      if (isUpdatedSuccess) {
        if (isUpdatedSuccess.status !== true) {
          await validateMarketplace(isUpdatedSuccess.message)
        }
      } else {
        throw `Smart contract ERROR!`
      }
    } else if (foundFeature.name === FEATURES.LENDING) {

      const newFee = (data.creatorFee + data.serviceCharge) * 100

      // Call Smartcontract to set token.
      const isUpdatedSuccess: any = await setTokenInfo(foundToken.addressCoin, newFee, true)
      if (isUpdatedSuccess) {
        if (isUpdatedSuccess.status !== true) {
          const revertedMessage = await validateErrorMsg(isUpdatedSuccess.message)
          throw revertedMessage
        }
      } else {
        throw `Smart contract ERROR!`
      }
    }
    //Save to ServiceCharge
    await ServiceChargeModel.create({
      feature: foundFeature._id,
      event: foundEvent._id,
      token: foundToken._id,
      serviceCharge: data.serviceCharge,
      creatorFee: data.creatorFee,
      isActive: true,
      isUnsupportedToken: false
    })

    return {
      data: {
        success: true,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateServiceCharge = async (data: IUpdateServiceCharge) => {
  try {

    // Verify fees percentage
    if (data.creatorFee + data.serviceCharge > 100) {
      throw `The total of A and B must not exceed 100.`
    }
    // Verify feature
    const foundServiceCharge = await ServiceChargeModel.findOne({
      _id: data.id
    }).populate({
      path: 'feature',
      select: 'name'
    }).populate({
      path: 'token',
      populate: {
        path: 'chain',
        select: 'chainId'
      },
      select: 'chain addressCoin'
    }).select({ serviceCharge: 1, creatorFee: 1, token: 1, feature: 1 }).lean()
    if (!foundServiceCharge) {
      throw `Service charge is not found.`
    }

    //New update equal to current value
    if (foundServiceCharge.serviceCharge === data.serviceCharge
      && foundServiceCharge.creatorFee === data.creatorFee
      && foundServiceCharge.token._id.toString() === data.token
    ) {
      throw `Equal to current value.`
    }

    //Marketplace
    if (foundServiceCharge.feature.name === FEATURES.MARKETPLACE) {
      //Verify token
      const foundToken = await StableCoinModel.findOne({
        _id: data.token
      }).populate({
        path: 'chain',
        select: 'chainId'
      }).select({ addressCoin: 1, chain: 1 }).lean()

      //Get contractAddress from token
      const newContractAddress = await getContractAddress(foundToken.chain.chainId)
      if (!newContractAddress) {
        throw `This chain is not supported.`
      }
      const newFee = (data.creatorFee + data.serviceCharge) * 100

      // Call Smartcontract to set token.
      const isUpdatedSuccess: any = await setTokenInfoContract(foundToken.addressCoin, newFee, true, foundToken.chain._id, newContractAddress)
      if (isUpdatedSuccess) {
        if (isUpdatedSuccess.status !== true) {
          await validateMarketplace(isUpdatedSuccess.message)
        }
      } else {
        throw `Smart contract ERROR!`
      }

      // If token changed. Set support token to unsupported.
      if (foundServiceCharge.token._id.toString() !== data.token) {
        const oldContractAddress = await getContractAddress(foundServiceCharge.token.chain.chainId)
        if (!oldContractAddress) {
          throw `This chain is not supported.`
        }
        const fee = (foundServiceCharge.creatorFee + foundServiceCharge.serviceCharge) * 100
        const isSuccess: any = await setTokenInfoContract(foundServiceCharge.token.addressCoin, fee, false, foundServiceCharge.token.chain._id, oldContractAddress)
        if (isSuccess) {
          if (isSuccess.status !== true) {
            await validateMarketplace(isSuccess.message)
          }
        } else {
          throw `Smart contract ERROR!`
        }
      }
    }

    //Update serviceCharge
    await ServiceChargeModel.findOneAndUpdate({
      _id: data.id
    }, {
      serviceCharge: data.serviceCharge,
      creatorFee: data.creatorFee,
      token: data.token,
      updatedAt: new Date()
    })

    return {
      data: {
        success: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateActiveServiceCharge = async (data: IUpdateActiveServiceCharge) => {
  try {

    // Verify feature
    const foundServiceCharge = await ServiceChargeModel.findOne({
      _id: data.id
    }).populate({
      path: 'feature',
      select: 'name'
    }).populate({
      path: 'token',
      populate: {
        path: 'chain',
        select: 'chainId'
      },
      select: 'chain addressCoin'
    }).select({ serviceCharge: 1, creatorFee: 1, token: 1, feature: 1, isActive: 1 }).lean()
    if (!foundServiceCharge) {
      throw `Service charge is not found.`
    }

    //New update equal to current value
    if (foundServiceCharge.isActive === data.active) {
      throw `The status has not changed.`
    }
    //Marketplace
    if (foundServiceCharge.feature.name === FEATURES.MARKETPLACE) {
      // get Contract address
      const contractAddress = await getContractAddress(foundServiceCharge.token.chain.chainId)
      if (!contractAddress) {
        throw `This chain is not supported.`
      }
      const fee = (foundServiceCharge.creatorFee + foundServiceCharge.serviceCharge) * 100
      const isSuccess: any = await setTokenInfoContract(foundServiceCharge.token.addressCoin, fee, data.active, foundServiceCharge.token.chain._id, contractAddress)
      if (isSuccess) {
        if (isSuccess.status !== true) {
          await validateMarketplace(isSuccess.message)
        }
      } else {
        throw `Smart contract ERROR!`
      }

    }

    //Update serviceCharge
    await ServiceChargeModel.findOneAndUpdate({
      _id: data.id
    }, {
      isActive: data.active,
      updatedAt: new Date()
    })

    return {
      data: {
        success: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listServiceCharge = async (data: IListAdminServiceCharge) => {
  try {

    // Set default values for page, limit, and skip
    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = { 'chain.name': 1 }

    let query: any = {}
    //Filter by token
    if (data.token) {
      query.token = ObjectId(data.token)
    }

    //Filter by event
    if (data.event) {
      const foundEvent = await EventModel.findOne({
        eventName: data.event
      }).select({
        _id: 1
      }).lean()

      if (!foundEvent) {
        throw `Event is not found.`
      }

      query.event = foundEvent._id
    }

    const foundFeature = await FeatureModel.findOne({
      name: data.feature
    }).select({
      _id: 1
    }).lean()

    if (!foundFeature) {
      throw `Feature is not found.`
    }

    // Query list of Servicecharge
    const aggregate = await ServiceChargeModel.aggregate([{
      $match: {
        feature: foundFeature._id,
        ...query
      }
    },
    {
      "$lookup":
      {
        "from": "stablecoins",
        "localField": "token",
        "foreignField": "_id",
        "pipeline": [
          {
            "$lookup":
            {
              "from": "chains",
              "localField": "chain",
              "foreignField": "_id",
              "as": "chain"
            },
          },
          { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } }
        ],
        "as": "currency"
      },
    },
    { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
    {
      "$lookup":
      {
        "from": "events",
        "localField": "event",
        "foreignField": "_id",
        "as": "event"
      },
    },
    { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
    {
      $project: {
        chain: {
          name: { $ifNull: ["$currency.chain.name", null] },
          image: { $ifNull: ["$currency.chain.image", null] },
        },
        currency: {
          id: "$currency._id",
          name: { $ifNull: ["$currency.symbol", null] }
        },
        event: { $ifNull: ["$event.eventName", null] },
        serviceCharge: '$serviceCharge',
        creatorFee: '$creatorFee',
        isActive: '$isActive',
        updatedAt: {
          $toLong: '$updatedAt'
        }
      }
    }, {
      '$facet': {
        count: [{ $count: "total" }],
        result: [
          {
            $sort: sort
          },
          {
            $skip: skip
          },
          {
            $limit: limit
          },
        ]
      }
    }
    ])

    // Return the result
    return {
      count: aggregate[0].count.length > 0 ? aggregate[0].count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: aggregate[0].result.length > 0 ? aggregate[0].result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createServiceCharge,
  updateServiceCharge,
  updateActiveServiceCharge,
  listServiceCharge
}