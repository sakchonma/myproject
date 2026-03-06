import {
  WAITING_SORT,
  SORT,
  IS_SC_STATUS,
  TYPE,
  EVENT_NAMES
} from "../consts/marketplace"
import {
  FEATURE,
  FEATURES
} from "../consts/feature"
import {
  redisClient,
  promisify
} from "../helpers/redisClient"
import {
  loggerInfoServiceNoDiscord
} from "../middlewares/log"
import {
  prepareQuery
} from "../helpers/query"
import { setTokenInfoContract } from "../helpers/contract/marketplace"
import {
  getEventId as getEventIdFromRedis
} from "../helpers/event"
import {
  validateMarketplace
} from "../helpers/validateFunctionError"
import FeatureModel from "../models/feature"
import EventModel from "../models/event"
import mongoose from "mongoose"
import MarketplaceSellModel from "../models/marketplaceSell"
import MarketplaceCollectionModel from "../models/marketplaceCollection"
import ServiceChargeModel from "../models/serviceCharge"
const ObjectId = mongoose.Types.ObjectId

export const sortWaitingMarketplace = async (word: String) => {
  let sort = null
  switch (word) {
    case WAITING_SORT[0]:
      sort = JSON.parse('{"item.createdAt": 1}')
      break;
    case WAITING_SORT[1]:
      sort = JSON.parse('{"item.createdAt": -1}')
      break;
  }
  return sort
}

export const sortMarketplace = async (word: String, status: Boolean) => {
  let sort = null
  switch (word) {
    case SORT[0]:
      sort = status ? JSON.parse('{"sell.createdAt": -1}') : JSON.parse('{"createdAt": -1}');
      break;
    case SORT[1]:
      sort = status ? JSON.parse('{"sell.updatedAt": -1}') : JSON.parse('{"updatedAt": -1}');
      break;
    case SORT[2]:
      sort = status ? JSON.parse('{"sell.ending": 1}') : JSON.parse('{"ending": 1}');
      break;
    case SORT[3]:
      sort = status ? JSON.parse('{"sell.priceCurrency": -1}') : JSON.parse('{"priceCurrency": -1}');
      break;
    case SORT[4]:
      sort = status ? JSON.parse('{"sell.priceCurrency": 1}') : JSON.parse('{"priceCurrency": 1}');
      break;
    case SORT[5]:
      sort = status ? JSON.parse('{"sell.view": -1}') : JSON.parse('{"view": -1}');
      break;
    case SORT[6]:
      sort = status ? JSON.parse('{"sell.createdAt": 1}') : JSON.parse('{"createdAt": 1}');
      break;
  }
  return sort
}

export const getEventId = async (eventName: String,) => {
  const featureData = await FeatureModel.findOne({ name: FEATURE[0] }).lean()
  let eventData = null
  if (featureData) {
    eventData = await EventModel.findOne({ feature: featureData._id, eventName: eventName }).lean()
  }
  return eventData ? ObjectId(eventData._id) : null
}


export const getContractAddress = async (chainId: number) => {
  try {
    // Binance
    if (chainId == 56 || chainId == 97) {
      return process.env.MARKETPLACE_BINANCE_ADDRESS
    } else if (chainId == 137 || chainId == 80001 || chainId == 80002) { //Polygon
      return process.env.MARKETPLACE_ADDRESS
    }
    return null
  } catch {
    return null
  }
}

export const getMarketplaceList = async () => {
  try {
    return await MarketplaceSellModel.aggregate([
      {
        $match: {
          isUnsupportedToken: false
        }
      },
      {
        "$lookup":
        {
          "from": "marketplaceitems",
          "localField": "item",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "profiles",
                "localField": "sellerId",
                "foreignField": "_id",
                "as": "sellerId"
              },
            },
            { "$unwind": { "path": "$sellerId", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplaceitem"
        },
      },
      { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "marketplacebundles",
          "localField": "bundle",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "profiles",
                "localField": "createdBy",
                "foreignField": "_id",
                "as": "createdBy"
              },
            },
            { "$unwind": { "path": "$createdBy", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplacebundle"
        }
      },
      { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "stablecoins",
          "localField": "currencyDefault",
          "foreignField": "_id",
          "as": "currencyDefault"
        }
      },
      { "$unwind": { "path": "$currencyDefault", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "stablecoins",
          "localField": "currencyStablecoin",
          "foreignField": "_id",
          "as": "currencyStablecoin"
        }
      },
      { "$unwind": { "path": "$currencyStablecoin", "preserveNullAndEmptyArrays": true } },
      {
        $project:
        {
          _id: 0,
          sell: {
            _id: "$_id",
            currencyDefault: { $ifNull: ["$currencyDefault.symbol", null] },
            currencyStablecoin: { $ifNull: ["$currencyStablecoin.symbol", null] },
            priceCurrency: { $toDouble: "$priceCurrency" },
            iconCurrency: { $ifNull: ["$currencyDefault.image", null] },
            iconStablecoin: { $ifNull: ["$currencyStablecoin.image", null] },
            view: { $ifNull: ["$view", 0] },
            isBuy: { $ifNull: ["$isBuy", null] },
            chain: { $ifNull: ["$chain", null] },
            scSell: { $ifNull: ["$scSell", null] },
            scCancel: { $ifNull: ["$scCancel", null] },
            isActive: { $ifNull: ["$isActive", null] },
            updatedAt: { $ifNull: [{ $toLong: "$updatedAt" }, null] },
            ending: { $ifNull: [{ $toLong: "$ending" }, null] },
            createdAt: { $ifNull: [{ $toLong: "$createdAt" }, null] }
          },
          bundle: {
            _id: { $ifNull: ["$marketplacebundle._id", null] },
            name: { $ifNull: ["$marketplacebundle.name", null] },
            description: { $ifNull: ["$marketplacebundle.description", null] },
            image: { $ifNull: ["$marketplacebundle.image", null] },
            nameOwner: { $ifNull: ["$marketplacebundle.createdBy.name", null] },
            createdAt: { $ifNull: [{ $toLong: "$marketplacebundle.createdAt" }, null] },
          },
          item: {
            _id: { $ifNull: ["$marketplaceitem._id", null] },
            name: { $ifNull: ["$marketplaceitem.name", null] },
            description: { $ifNull: ["$marketplaceitem.description", null] },
            image: { $ifNull: ["$marketplaceitem.urlImage", null] },
            tokenId: { $ifNull: ["$marketplaceitem.tokenId", null] },
            tokenStandard: {
              $ifNull: ["$marketplaceitem.tokenStandard", null]
            },
            bundle: {
              $ifNull: ["$marketplaceitem.bundle", null]
            },
            nameOwner: { $ifNull: ["$marketplaceitem.sellerId.name", null] },
            createdAt: { $ifNull: [{ $toLong: '$marketplaceitem.createdAt' }, null] },
          },
        }
      },
    ]
    )
  }
  catch {
    return []
  }
}

export const getMarketplaceFromRedis = async () => {
  try {
    let result = []
    const getAsync = promisify(redisClient.get).bind(redisClient)
    const redisMarketplaceList = await getAsync('marketplace_list')
    if (redisMarketplaceList === null) {
      //Fetch gacha list
      result = await getMarketplaceList()
      //Set redis for gacha list
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync('marketplace_list', 30, JSON.stringify(result))
      loggerInfoServiceNoDiscord(
        'SET ' + 'marketplace_list success',
        'RADIS'
      )
    } else {
      result = JSON.parse(redisMarketplaceList)
    }
    return result
  }
  catch {
    return []
  }
}
export const sortFilter = (item, sort) => {
  // Apply filters based on sorting.
  try {
    if (!sort) {
      return true
    }

    if (sort == SORT[0]) {
      return item.sell.isBuy === false
    }
    else if (sort == SORT[1]) {
      return item.sell.isBuy === true
    }
    else if (sort == SORT[2]) {
      return item.sell.ending >= new Date().getTime()
    }
    return true
  }
  catch {
    return false
  }
}

export const currencytFilter = (item, currencyDefault) => {
  // Apply filters based on currency default.
  try {
    if (!currencyDefault) {
      return true
    }
    const searchString = new RegExp(prepareQuery(currencyDefault), 'i')
    return searchString.test(item.sell.currencyDefault)
  }
  catch {
    return false
  }
}

export const priceFilter = (item, priceMin, priceMax) => {
  // Apply filters based on price range.
  try {
    let inMinRange = true
    let inMaxRange = true
    if (priceMin) {
      inMinRange = item.sell.priceCurrency >= +priceMin
    }
    if (priceMax) {
      inMaxRange = item.sell.priceCurrency <= +priceMax
    }
    return inMinRange && inMaxRange
  }
  catch {
    return false
  }
}

export const chainFilter = (item, chain) => {
  // Apply filters based on chain.
  try {
    if (!chain || chain.length == 0) {
      return true
    }
    const dataChainIds = chain.map(chainId => chainId.toString());
    return dataChainIds.includes(item.sell.chain.toString())
  }
  catch {
    return false
  }
}

export const additionalFilter = (item) => {
  // Apply additional filters
  try {
    const result =
      item.sell.scSell === IS_SC_STATUS[2] &&
      item.sell.scCancel !== IS_SC_STATUS[2] &&
      item.sell.isActive === true &&
      (
        item.sell.ending === null ||
        item.sell.ending === 0 ||
        item.sell.ending > new Date().getTime()
      )
    return result

  } catch {
    return false
  }
}

export const itemInBundleFilter = (item) => {
  // Filter item
  try {
    return item.item.tokenStandard !== "ERC-721" || (item.item.tokenStandard === "ERC-721" && item.item.bundle === null)

  } catch {
    return false
  }
}

export const itemFilterType = (item, type) => {
  // Filter by type
  try {
    if (!type) {
      return true
    }
    // Item type
    if (type == TYPE[0]) {
      return item.item._id !== null
    } else if (type == TYPE[1]) { // Bundle type
      return item.bundle._id !== null
    }
    return true
  } catch {
    return false
  }
}

export const searchFilter = (item, keyword) => {
  // Apply filters based on search keywords.
  try {
    if (!keyword) {
      return true
    }
    const searchString = new RegExp(prepareQuery(keyword), 'i')
    return searchString.test(item.item.name) || searchString.test(item.bundle.name)

  }
  catch {
    return false
  }
}

export const sortMarketplaceRedis = (items, word) => {
  let sortedItem = null
  switch (word) {
    case SORT[0]:
      sortedItem = items.sort((a, b) => b.sell.createdAt - a.sell.createdAt);
      break;
    case SORT[1]:
      sortedItem = items.sort((a, b) => b.sell.updatedAt - a.sell.updatedAt)
      break;
    case SORT[2]:
      sortedItem = items.sort((a, b) => a.sell.ending - b.sell.ending)
      break;
    case SORT[3]:
      sortedItem = items.sort((a, b) => b.sell.priceCurrency - a.sell.priceCurrency)
      break;
    case SORT[4]:
      sortedItem = items.sort((a, b) => a.sell.priceCurrency - b.sell.priceCurrency)
      break;
    case SORT[5]:
      sortedItem = items.sort((a, b) => b.sell.view - a.sell.view)
      break;
    case SORT[6]:
      sortedItem = items.sort((a, b) => a.sell.createdAt - b.sell.createdAt)
      break;
  }
  return sortedItem
}

export const queryFilter = (item, data) => {
  return searchFilter(item, data.search) &&
    itemFilterType(item, data.type) &&
    itemInBundleFilter(item) &&
    additionalFilter(item) &&
    chainFilter(item, data.chain) &&
    currencytFilter(item, data.currencyDefault) &&
    priceFilter(item, data.priceMin, data.priceMax) &&
    sortFilter(item, data.sort)
}

export const insertCollection = async (contractAddress, chain, tokenStandard, image) => {
  // Create Marketplace Collection
  try {
    await MarketplaceCollectionModel.findOneAndUpdate({
      address: contractAddress,
      chain: chain
    }, {
      $setOnInsert: {
        logo: image,
        address: contractAddress,
        tokenStandard: tokenStandard,
        chain: chain,
        isFulfill: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    }, { upsert: true, setDefaultsOnInsert: true })
    return true
  }
  catch {
    return false
  }
}
export const getSellEvent = async () => {
  return await getEventIdFromRedis(FEATURES.MARKETPLACE, EVENT_NAMES.SELL)
}
export const updateSellTokenInfo = async (featureId, tokenId, addressCoin, chainInfo, isActive) => {
  try {
    //Find Sell EVENT ID
    const getSellEventId = await getSellEvent()

    //Find service charge
    const foundServiceCharge = await ServiceChargeModel.findOne({
      token: tokenId,
      feature: featureId,
      event: getSellEventId
    }).select({
      serviceCharge: 1,
      creatorFee: 1
    }).lean()

    //Don't used in serviceCharge.
    if (!foundServiceCharge) {
      return
    }

    //Get contractAddress from token
    const contractAddress = await getContractAddress(chainInfo.chainId)
    if (!contractAddress) {
      throw `This chain is not supported.`
    }
    const newFee = (foundServiceCharge.creatorFee + foundServiceCharge.serviceCharge) * 100

    // Call Smartcontract to set token.
    const isUpdatedSuccess: any = await setTokenInfoContract(addressCoin, newFee, false, chainInfo._id, contractAddress)
    if (isUpdatedSuccess) {
      if (isUpdatedSuccess.status !== true) {
        await validateMarketplace(isUpdatedSuccess.message)
      }
    } else {
      throw `Smart contract ERROR!`
    }

    //Set unsupportedToken
    await ServiceChargeModel.updateOne({
      _id: foundServiceCharge._id
    }, {
      isActive,
      isUnsupportedToken: true,
      updatedAt: new Date()
    })
    //Update Item
    await MarketplaceSellModel.updateMany({
      currencyDefault: tokenId,
    }, {
      isUnsupportedToken: true,
      updatedAt: new Date()
    })
  }
  catch (error) {
    throw error
  }
}