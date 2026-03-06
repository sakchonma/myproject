import {
  ICreateCurrency,
  IListCurrency,
  IUpdateCurrency
} from "../../types/currency"
import StableCoinModel from "../../models/stableCoin"
import ChainModel from "../../models/chain"
import ServiceChargeModel from "../../models/serviceCharge"
import FeatureModel from "../../models/feature"
import GachaModel from "../../models/gacha"
import FeeModel from "../../models/fee"
import { prepareQuery } from "../../helpers/query"
import { getEventId, getContractAddress } from "../../helpers/marketplace"
import { FEATURE, FEATURES } from "../../consts/feature"
import {
  EVENT_NAME
} from "../../consts/marketplace"
import {
  setTokenInfoContract
} from "../../helpers/contract/marketplace"
import {
  updateTokenInfo
} from "../../helpers/gacha"
import {
  updateSellTokenInfo
} from "../../helpers/marketplace"
import {
  validateMarketplace
} from "../../helpers/validateFunctionError"
import {
  GACHA
} from "../../consts/fee"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createCurrency = async (data: ICreateCurrency) => {
  try {

    // Verify chain
    const chainInfo = await ChainModel.findOne({
      _id: data.chain
    }).lean()
    if (!chainInfo) {
      throw `Chain does not exists.`
    }

    // Verify feature
    const featureInfo = await FeatureModel.findOne({
      _id: data.feature
    }).lean()
    if (!featureInfo) {
      throw `Feature does not exists.`
    }

    // Check whether symbol is duplicated.
    const checkSymbolDup = await StableCoinModel.findOne({
      symbol: { '$regex': new RegExp(`^${await prepareQuery(data.symbol)}$`), '$options': 'i' },
      chain: data.chain,
      feature: data.feature,
      addressCoin: data.addressCoin
    }).lean()
    if (checkSymbolDup) {
      throw `This currency already exists.`
    }

    const dateTime = new Date().getTime()
    const newStableCoin: any = new StableCoinModel({
      chain: data.chain,
      symbol: data.symbol,
      currencyName: data.currencyName,
      isStablecoin: data.isStablecoin,
      addressCoin: data.addressCoin,
      feature: data.feature,
      image: data.image,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newStableCoin.save()

    return {
      data: {
        message: 'The creation of the currency has been successfully completed.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listCurrency = async (data: IListCurrency) => {
  try {
    let query: any = {}
    const page = data.page;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }
    if (
      data.currencyName
    ) {
      query.currencyName = { '$regex': await prepareQuery(data.currencyName), '$options': 'i' }
    }

    if (data.chain) {
      query.chain = ObjectId(data.chain)
    }

    if (data.feature) {
      query.feature = ObjectId(data.feature)
    }

    const queryChainId: any = {}
    if (data.chainId !== undefined) {
      queryChainId['chain.chainId'] = data.chainId
    }

    const queryFeatureName: any = {}
    if (data.featureName) {
      queryFeatureName['feature.name'] = data.featureName
    }

    const limit = data.limit;
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const totalCurrency = await StableCoinModel.aggregate([
      { $match: query },
      {
        "$lookup":
        {
          "from": "chains",
          "localField": "chain",
          "foreignField": "_id",
          "pipeline": [
            {
              "$project":
              {
                name: 1,
                image: 1,
                chainId: 1
              }
            },
          ],
          "as": "chain"
        }
      },
      { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
      { $match: queryChainId },
      {
        "$lookup":
        {
          "from": "features",
          "localField": "feature",
          "foreignField": "_id",
          "pipeline": [
            {
              "$project":
              {
                name: 1
              }
            },
          ],
          "as": "feature"
        }
      },
      { "$unwind": { "path": "$feature", "preserveNullAndEmptyArrays": true } },
      { $match: queryFeatureName },
      {
        $count: "total"
      }
    ])

    const count = totalCurrency.length > 0 ? totalCurrency[0].total : 0
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    const result = await StableCoinModel.aggregate([{
      $match: query
    },
    {
      "$lookup":
      {
        "from": "chains",
        "localField": "chain",
        "foreignField": "_id",
        "pipeline": [
          {
            "$project":
            {
              name: 1,
              image: 1,
              chainId: 1
            }
          },
        ],
        "as": "chain"
      }
    },
    { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
    { $match: queryChainId },
    {
      "$lookup":
      {
        "from": "features",
        "localField": "feature",
        "foreignField": "_id",
        "pipeline": [
          {
            "$project":
            {
              name: 1
            }
          },
        ],
        "as": "feature"
      }
    },
    { "$unwind": { "path": "$feature", "preserveNullAndEmptyArrays": true } },
    { $match: queryFeatureName },
    {
      $project: {
        chain: 1,
        symbol: 1,
        currencyName: 1,
        isStablecoin: 1,
        image: 1,
        addressCoin: 1,
        feature: 1,
        isDefault: 1,
        isActive: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
      }
    },
    {
      $sort: sort
    },
    {
      $skip: skip
    },
    {
      $limit: limit
    }])

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const updateCurrency = async (data: IUpdateCurrency) => {
  try {
    // Verify currency
    const foundCurrency = await StableCoinModel.findOne({
      _id: data.currencyId
    }).populate({
      path: 'chain',
      select: 'chainId _id'
    }).populate({
      path: 'feature',
      select: 'name _id'
    }).select({ _id: 1, feature: 1, addressCoin: 1, chain: 1 }).lean()

    if (!foundCurrency) {
      throw `Currency does not exists.`
    }

    // Verify chain
    const chainInfo = await ChainModel.findOne({
      _id: data.chain
    }).lean()
    if (!chainInfo) {
      throw `Chain does not exists.`
    }

    // Verify feature
    const featureInfo = await FeatureModel.findOne({
      _id: data.feature
    }).select({ _id: 1, name: 1 }).lean()
    if (!featureInfo) {
      throw `Feature does not exists.`
    }

    // Check whether symbol is duplicate.
    const checkSymbolDup = await StableCoinModel.findOne({
      _id: {
        $ne: data.currencyId
      },
      symbol: { '$regex': new RegExp(`^${await prepareQuery(data.symbol)}$`), '$options': 'i' },
      chain: data.chain,
      feature: data.feature,
      addressCoin: data.addressCoin
    }).select({ _id: 1 }).lean()
    if (checkSymbolDup) {
      throw `This currency already exists.`
    }

    if (foundCurrency.feature._id.toString() !== data.feature || foundCurrency.chain._id.toString() !== data.chain || foundCurrency.addressCoin !== data.addressCoin) {
      if (foundCurrency.feature.name == FEATURES.GACHAPON) {
        await updateTokenInfo(foundCurrency._id, foundCurrency.addressCoin, false)
      } else if (foundCurrency.feature.name == FEATURES.MARKETPLACE) {
        await updateSellTokenInfo(foundCurrency.feature._id, foundCurrency._id, foundCurrency.addressCoin, foundCurrency.chain, false)
      }
    }

    //Update currency
    const updateCurrency = await StableCoinModel.findOneAndUpdate({ _id: data.currencyId }, {
      symbol: data.symbol,
      chain: data.chain,
      feature: data.feature,
      addressCoin: data.addressCoin,
      currencyName: data.currencyName,
      isStablecoin: data.isStablecoin,
      image: data.image,
      updatedAt: new Date()
    })

    if (!updateCurrency) {
      throw `Can't update currency.`
    }

    return {
      data: {
        message: 'The currency was updated successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteCurrency = async (id) => {
  try {

    const foundCurrency = await StableCoinModel.findOne({
      _id: id
    }).populate({
      path: 'feature',
      select: 'name'
    }).select({
      _id: 1,
      feature: 1,
      isActive: 1,
      addressCoin: 1,
      chain: 1
    }).populate({
      path: 'chain',
      select: '_id chainId'
    }).lean()

    if (!foundCurrency) {
      throw `Currency does not exists.`
    }

    if (foundCurrency.feature.name === FEATURES.GACHAPON) {
      //Update support Token on smart contract
      await updateTokenInfo(foundCurrency._id, foundCurrency.addressCoin, false)
    } else if (foundCurrency.feature.name === FEATURES.MARKETPLACE) {
      // Update support Token on smart contract
      await updateSellTokenInfo(foundCurrency.feature._id, foundCurrency._id, foundCurrency.addressCoin, foundCurrency.chain, false)
    }

    await StableCoinModel.findOneAndUpdate({
      _id: id
    }, {
      isActive: false,
      updatedAt: new Date()
    })

    return {
      data: {
        message: 'The currency was deleted successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createCurrency,
  listCurrency,
  updateCurrency,
  deleteCurrency
}