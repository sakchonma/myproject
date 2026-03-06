import {
  IUpdateCreationFees,
  IUpdateItemFees,
  IUpdateGachaponFees,
  IUpdatePriceFeesPercentage,
  ICreatePriceFeesPercentage,
  IListGachaponFees,
  IUpdateActivePriceFeesPercentage
} from "../../types/gacha"
import FeeModel from "../../models/fee"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId
import {
  setCreationFees,
  setItemFees,
  getCreationFees,
  getItemFees,
  setGachaponFees,
  setPriceFeesPercentage,
  setTokenInfo,
  adminFeesWithdraw,
} from '../../helpers/contract/gacha'
import {
  getFeatureId
} from "../../helpers/feature"

import {
  GACHA
} from "../../consts/fee"
import {
  FEATURES
} from "../../consts/feature"

import { validateGacha } from "../../helpers/validateFunctionError";
import StableCoinModel from "../../models/stableCoin"
import GachaModel from "../../models/gacha"

const updateCreationFees = async (data: IUpdateCreationFees) => {
  try {
    if (data.fee < 0) {
      throw `Fee must greater than zero`
    }
    const currentFee = await getCreationFees()
    if (data.fee === currentFee) {
      throw `Equal to current value.`
    }

    const isSuccess: any = await setCreationFees(data.fee)
    if (isSuccess) {
      if (isSuccess.status !== true) {
        throw `Smart contract ERROR! Status is not success`
      }
    } else {
      throw `Smart contract ERROR!`
    }
    return {
      data: {
        success: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateItemFees = async (data: IUpdateItemFees) => {
  try {
    if (data.fee < 0) {
      throw `Fee must greater than zero`
    }

    const currentFee = await getItemFees()
    if (data.fee === currentFee) {
      throw `Equal to current value.`
    }

    const isSuccess: any = await setItemFees(data.fee)
    if (isSuccess) {
      if (isSuccess.status !== true) {
        throw `Smart contract ERROR! Status is not success`
      }
    } else {
      throw `Smart contract ERROR!`
    }
    return {
      data: {
        success: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const withdrawFee = async () => {
  try {

    const isSuccess: any = await adminFeesWithdraw()
    if (isSuccess) {
      if (isSuccess.status !== true) {
        await validateGacha(isSuccess.message)
      }
    } else {
      throw `Smart contract ERROR!`
    }
    return {
      data: {
        success: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getGachaponFees = async () => {
  try {
    const foundFee = await FeeModel.findOne({
      feature: 'Gacha',
      subService: 'spin'
    }).select({
      fee: 1
    }).lean()

    if (!foundFee) {
      throw `Smart contract error.`
    }

    return {
      data: {
        fee: foundFee.fee
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createPriceFeesPercentage = async (data: ICreatePriceFeesPercentage) => {
  try {

    //Check duplicate token
    const foundFee = await FeeModel.findOne({
      feature: GACHA.FEATURE,
      subService: GACHA.PRICE_FEES_PERCENTAGE,
      token: data.token
    })
      .select({
        _id: 1
      }).lean()

    if (foundFee) {
      throw `The fee already exists.`
    }

    //Get feature'id
    const featureId = await getFeatureId(FEATURES.GACHAPON)
    if (!featureId) {
      throw `Feature is not found.`
    }

    //Get token's address
    const foundToken = await StableCoinModel.findOne({ _id: data.token, feature: featureId }).select({
      addressCoin: 1
    }).lean()
    if (!foundToken) {
      throw `Token is not found.`
    }
    //Call smartcontract
    const isSuccess: any = await setTokenInfo(
      foundToken.addressCoin,
      data.fee,
      0,
      data.minPrice,
      true
    )

    if (isSuccess) {
      if (isSuccess.status !== true) {
        throw `Smart contract ERROR! Status is not success`
      }
    } else {
      throw `Smart contract ERROR!`
    }

    // Create token
    await FeeModel.create({
      feature: GACHA.FEATURE,
      subService: GACHA.PRICE_FEES_PERCENTAGE,
      fee: data.fee,
      token: data.token,
      minPrice: data.minPrice,
      createdBy: data.userId,
      updatedBy: data.userId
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

const updatePriceFeesPercentage = async (data: IUpdatePriceFeesPercentage) => {
  try {

    //Verify fee already exists.
    const foundFee = await FeeModel.findOne({
      _id: data.id
    })
      .select({
        _id: 1,
        token: 1,
        fee: 1,
        minPrice: 1
      }).lean()

    if (!foundFee) {
      throw `The fee is not found.`
    }

    //Verify fee already exists.
    const foundDuplicateToken = await FeeModel.findOne({
      _id: {
        $ne: data.id
      },
      token: data.token,
      feature: GACHA.FEATURE,
      subService: GACHA.PRICE_FEES_PERCENTAGE,
    })
      .select({
        _id: 1
      }).lean()

    if (foundDuplicateToken) {
      throw `The fee with this token is already exists.`
    }

    //Get feature's id
    const featureId = await getFeatureId(FEATURES.GACHAPON)
    if (!featureId) {
      throw `Feature is not found.`
    }

    //Get token's address
    const foundToken = await StableCoinModel.findOne({ _id: data.token, feature: featureId }).select({
      addressCoin: 1
    }).lean()
    if (!foundToken) {
      throw `Token is not found.`
    }

    if (data.token !== foundFee.token.toString()) {
      //Call smartcontract to set unsupport Token.
      const setUnsupportToken: any = await setTokenInfo(
        foundToken.addressCoin,
        foundFee.fee,
        0,
        foundFee.minPrice,
        false
      )

      if (setUnsupportToken) {
        if (setUnsupportToken.status !== true) {
          throw `Smart contract ERROR! Set unsupport token is not success`
        }
      } else {
        throw `Smart contract ERROR!`
      }
    }


    //Call smartcontract to set new token.
    const setSupportToken: any = await setTokenInfo(
      foundToken.addressCoin,
      data.fee,
      0,
      data.minPrice,
      true
    )

    if (setSupportToken) {
      if (setSupportToken.status !== true) {
        throw `Smart contract ERROR! Set support token is not success`
      }
    } else {
      throw `Smart contract ERROR!`
    }

    // update token
    await FeeModel.findOneAndUpdate({
      _id: data.id
    }, {
      token: data.token,
      fee: data.fee,
      minPrice: data.minPrice,
      updatedBy: data.userId
    })

    await GachaModel.updateMany({
      currency: data.token,
      price: {
        $lt: parseFloat(data.minPrice)
      }
    }, {
      isPriceLower: true,
      active: false,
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

const listGachaponFees = async (data: IListGachaponFees) => {
  try {
    let query: any = { feature: 'Gacha' }
    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10;
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    if (data.token) {
      query.token = ObjectId(data.token)
    }

    const result = await FeeModel.aggregate([{
      $match: query
    }, {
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
          { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
        ],
        "as": "token"
      },
    },
    { "$unwind": { "path": "$token", "preserveNullAndEmptyArrays": true } },
    {
      $sort: { 'token.chain.name': 1 }
    }, {
      $project: {
        chain: {
          $cond: [
            { $ifNull: ["$token.chain", false] },
            {
              id: { $ifNull: ["$token.chain._id", null] },
              name: { $ifNull: ["$token.chain.name", null] },
              image: { $ifNull: ["$token.chain.image", null] }
            },
            null,
          ]
        },
        currency: {
          $cond: [
            { $ifNull: ["$token", false] },
            {
              id: { $ifNull: ["$token._id", null] },
              name: { $ifNull: ["$token.currencyName", null] },
              image: { $ifNull: ["$token.image", null] },
            },
            null,
          ]
        },
        id: '$_id',
        _id: 0,
        subService: '$subService',
        fee: '$fee',
        minPrice: { $ifNull: ["$minPrice", null] },
        isMinPriceLower: { $ifNull: ["$isMinPriceLower", true] },
        isUnsupportedToken: { $ifNull: ["$isUnsupportedToken", true] },
        isActive: { $ifNull: ["$isActive", null] },
        updatedAt: {
          $toLong: "$updatedAt"
        }
      }
    }, {
      $facet: {
        count: [{
          $count: "total"
        }],
        result: [
          {
            $skip: skip
          },
          {
            $limit: limit
          }
        ]
      }
    },
    { "$unwind": { "path": "$count", "preserveNullAndEmptyArrays": true } },
    {
      $project: {
        total: { $ifNull: ["$count.total", 0] },
        result: "$result"
      }
    }])

    return {
      count: result.length > 0 ? result[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result[0].result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}


const updateActivePriceFeesPercentage = async (data: IUpdateActivePriceFeesPercentage) => {
  try {

    //Verify fee already exists.
    const foundFee = await FeeModel.findOne({
      _id: data.id
    }).populate({
      path: 'token',
      select: 'addressCoin _id'
    })
      .select({
        _id: 1,
        token: 1,
        fee: 1,
        minPrice: 1,
        isActive: 1,
        isMinPriceLower: 1,
        isUnsupportedToken: 1
      }).lean()


    if (!foundFee) {
      throw `The fee is not found.`
    }

    if (foundFee.isActive == data.active) {
      throw `The status has not changed.`
    }

    if (data.active === true) {
      if (foundFee.isMinPriceLower) {
        throw `Please update minimum price.`
      }

      if (foundFee.isUnsupportedToken) {
        throw `This fee used an unsupported token, Please update the token.`
      }
    }
    //Call smartcontract to update support Token.
    const updateToken: any = await setTokenInfo(
      foundFee.token.addressCoin,
      foundFee.fee,
      0,
      foundFee.minPrice,
      data.active
    )

    if (updateToken) {
      if (updateToken.status !== true) {
        throw `Smart contract ERROR! Set support token is not success`
      }
    } else {
      throw `Smart contract ERROR!`
    }

    // update token
    await FeeModel.findOneAndUpdate({
      _id: data.id
    }, {
      isActive: data.active,
      updatedAt: new Date(),
      updatedBy: data.userId
    })

    //Update gacha using this fee
    if (data.active == false) {
      await GachaModel.updateMany({
        currency: foundFee.token._id,
        isUnsupportedToken: false
      }, {
        isUnsupportedToken: true,
        updatedAt: new Date()
      })
    }

    return {
      data: {
        success: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export {
  updateCreationFees,
  updateItemFees,
  updatePriceFeesPercentage,
  withdrawFee,
  getGachaponFees,
  createPriceFeesPercentage,
  listGachaponFees,
  updateActivePriceFeesPercentage
}