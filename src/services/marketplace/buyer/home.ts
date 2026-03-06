
import MarketplaceSellModel from "../../../models/marketplaceSell"
import MarketplaceBuyModel from "../../../models/marketplaceBuy"
import MarketplaceBundleModel from "../../../models/marketplaceBundle"
import MarketplaceItemModel from "../../../models/marketplaceItem"
import MarketplaceOfferModel from "../../../models/marketplaceOffer"
import ProfileModel from "../../../models/profile"
import MarketplaceHistoryModel from "../../../models/marketplaceHistory"
import MarketplaceHistoryOfferModel from "../../../models/marketplaceHistoryOffer"
import {
  IListMarketPlace,
  IDetailMarketPlaceSell,
  ICreateMarketPlaceBuy,
  ICreateCounterMarketPlaceOffer,
  ICreateMarketPlaceOffer,
  IAcceptMarketPlaceOffer,
  IUpdateMarketPlaceOffer,
  IDetailMarketPlaceOfferList,
} from "../../../types/marketplaceBuyer"
import { prepareQuery } from "../../../helpers/query"
import {
  IS_SC_STATUS,
  OFFER_STATUS,
  SORT,
  EVENT_NAME,
  TYPE,
} from "../../../consts/marketplace"
import { getPriceRedis } from "../../../helpers/waiting"
import { sortMarketplace, getEventId, queryFilter, getMarketplaceFromRedis, sortMarketplaceRedis } from "../../../helpers/marketplace"
import {
  checkSorting
} from "../../../utils/marketplace/marketplaceSell"
import mongoose from "mongoose"
import { pagination } from "../../../utils/array"
const ObjectId = mongoose.Types.ObjectId

const listMarketPlace = async (data: IListMarketPlace) => {
  try {

    // Check if sorting and type values are valid.
    if (!await checkSorting(data.sort)) {
      throw `sort is invalid.`
    }
    if (data.type && !TYPE.includes(data.type)) {
      throw `Invalid type`
    }

    // Get marketplace list from redis
    const marketplaceList = await getMarketplaceFromRedis()
    // Filter
    let marketplaceFilterList = marketplaceList.filter(
      item => queryFilter(item, data)
    )

    // Apply filters based on sorting.
    if (data.sort) {
      marketplaceFilterList = sortMarketplaceRedis(marketplaceFilterList, data.sort)
    }
    // Pagination
    let result = await pagination(marketplaceFilterList, data.limit, data.page)

    // Calculate priceStablecoin for each sell items.
    if (result.data.length > 0) {
      // calculate priceStablecoin
      for (let index = 0; index < result.data.length; index++) {
        if (result.data[index].sell.currencyDefault != 'USDT' && result.data[index].sell.currencyDefault != null) {
          const getPrice = await getPriceRedis(result.data[index].sell.currencyDefault, 'USDT', 'kucoin')
          const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result.data[index].sell.priceCurrency)).toFixed(2)
          getPrice ? result.data[index].sell.priceStablecoin = calPriceStablecoin.toString() : null
        }
      }
    }

    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailMarketPlaceSell = async (data: IDetailMarketPlaceSell) => {
  try {
    let result = null
    let isOwner = false
    let isOffer = false
    const isBundle = data.isBundle == 'true' ? true : false
    if (!isBundle) {
      // Get details of a single item in sell.
      result = await MarketplaceSellModel.aggregate(
        [{
          $match: {
            item: ObjectId(data.id.toString()),
            isActive: true,
            scSell: {
              $ne:
                IS_SC_STATUS[1]
            },
            $or: [{
              ending: null
            }, {
              ending: 0
            }, {
              ending:
                { '$gte': new Date() }
            }]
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
                  "from": "marketplacecollections",
                  "localField": "contractAddress",
                  "foreignField": "address",
                  "let": { chain: "$chain" },
                  "pipeline": [
                    { "$match": { "$expr": { "$eq": ["$chain", "$$chain"] } } },
                    {
                      "$project": {
                        _id: 0,
                        id: "$_id",
                        name: "$name",
                        slugName: "$slugName"
                      }
                    }
                  ],
                  "as": "collection"
                }
              },
              { "$unwind": { "path": "$collection", "preserveNullAndEmptyArrays": true } },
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
              {
                "$lookup":
                {
                  "from": "tags",
                  "localField": "tag",
                  "foreignField": "_id",
                  "as": "tag"
                },
              },
            ],
            "as": "marketplaceitem"
          },
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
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
          "$lookup":
          {
            "from": "servicecharges",
            "localField": "serviceCharge",
            "foreignField": "_id",
            "as": "serviceCharge"
          }
        },
        { "$unwind": { "path": "$serviceCharge", "preserveNullAndEmptyArrays": true } },
        {
          $project:
          {
            _id: 0,
            sell: {
              _id: "$_id",
              currencyDefault: {
                _id: "$currencyDefault._id",
                currencyName: "$currencyDefault.currencyName",
                image: "$currencyDefault.image",
                symbol: "$currencyDefault.symbol",
                addressCoin: "$currencyDefault.addressCoin"
              },
              priceCurrency: "$priceCurrency",
              iconCurrency: "$currencyDefault.image",
              typeSell: "$typeSell",
              serviceCharge: {
                $ifNull: ["$serviceCharge.serviceCharge", null]
              },
              creatorFee: {
                $ifNull: ["$serviceCharge.creatorFee", null]
              },
              scSellId: "$scSellId",
              ending: { $toLong: "$ending" },
              updatedAt: { $toLong: "$updatedAt" },
              view: "$view",
              sellerId: "$sellerId",
              scSell: "$scSell",
              isUnsupportedToken: {
                $ifNull: ["$isUnsupportedToken", true]
              },
            },
            bundle: {
              _id: null,
              name: null,
              description: null,
              image: null,
              nameOwner: null,
              imageOwner: null,
              createdAt: null,
            },
            item: [{
              _id: "$marketplaceitem._id",
              name: "$marketplaceitem.name",
              collection: '$marketplaceitem.collection',
              description: "$marketplaceitem.description",
              image: ["$marketplaceitem.urlImage"],
              contractAddress: "$marketplaceitem.contractAddress",
              chain: {
                _id: "$marketplaceitem.chain._id",
                name: "$marketplaceitem.chain.name",
                image: "$marketplaceitem.chain.image"
              },
              tag: {
                '$map': {
                  'input': '$marketplaceitem.tag',
                  'as': 'tag',
                  'in': {
                    _id: '$$tag._id',
                    name: '$$tag.name',
                  },
                }
              },
              tokenStandard: "$marketplaceitem.tokenStandard",
              tokenId: "$marketplaceitem.tokenId",
              amount: "$marketplaceitem.amount",
              nameOwner: "$marketplaceitem.sellerId.name",
              imageOwner: "$marketplaceitem.sellerId.image",
              createdAt: { $toLong: "$marketplaceitem.createdAt" },
            }]
          }
        }]
      )
    } else {
      // Get details of a bundle in sell.
      result = await MarketplaceSellModel.aggregate(
        [{
          $match: {
            bundle: ObjectId(data.id.toString()),
            isActive: true,
            scSell: {
              $ne:
                IS_SC_STATUS[1]
            },
            $or: [{
              ending: null
            }, {
              ending: 0
            }, {
              ending:
                { '$gte': new Date() }
            }]
          }
        },
        {
          "$lookup":
          {
            "from": "marketplaceitems",
            "localField": "bundle",
            "foreignField": "bundle",
            "pipeline": [{
              "$lookup":
              {
                "from": "marketplacecollections",
                "localField": "contractAddress",
                "foreignField": "address",
                "let": { chain: "$chain", contractAddress: "contractAddress" },
                "pipeline": [
                  {
                    "$match": {
                      "$expr": { "$eq": ["$chain", "$$chain"] }
                    }
                  },
                  {
                    "$project": {
                      _id: 0,
                      id: "$_id",
                      name: "$name",
                      slugName: "$slugName"
                    }
                  }
                ],
                "as": "collection"
              }
            },
            { "$unwind": { "path": "$collection", "preserveNullAndEmptyArrays": true } },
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
            {
              "$lookup":
              {
                "from": "tags",
                "localField": "tag",
                "foreignField": "_id",
                "as": "tag"
              },
            },
            ],
            "as": "marketplaceitem"
          },
        },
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
          "$lookup":
          {
            "from": "servicecharges",
            "localField": "serviceCharge",
            "foreignField": "_id",
            "as": "serviceCharge"
          }
        },
        { "$unwind": { "path": "$serviceCharge", "preserveNullAndEmptyArrays": true } },
        {
          $project:
          {
            _id: 0,
            sell: {
              _id: "$_id",
              currencyDefault: {
                _id: "$currencyDefault._id",
                currencyName: "$currencyDefault.currencyName",
                image: "$currencyDefault.image",
                symbol: "$currencyDefault.symbol",
                addressCoin: "$currencyDefault.addressCoin"
              },
              priceCurrency: "$priceCurrency",
              iconCurrency: "$currencyDefault.image",
              typeSell: "$typeSell",
              serviceCharge: {
                $ifNull: ["$serviceCharge.serviceCharge", null]
              },
              creatorFee: {
                $ifNull: ["$serviceCharge.creatorFee", null]
              },
              scSellId: "$scSellId",
              ending: { $toLong: "$ending" },
              updatedAt: { $toLong: "$updatedAt" },
              view: "$view",
              sellerId: "$sellerId",
              scSell: "$scSell",
              isUnsupportedToken: {
                $ifNull: ["$isUnsupportedToken", true]
              },
            },
            bundle: {
              _id: "$marketplacebundle._id",
              name: "$marketplacebundle.name",
              description: "$marketplacebundle.description",
              image: "$marketplacebundle.image",
              nameOwner: "$marketplacebundle.createdBy.name",
              imageOwner: "$marketplacebundle.createdBy.image",
              createdAt: { $toLong: "$marketplacebundle.createdAt" },
            },
            item: {
              '$map': {
                'input': '$marketplaceitem',
                'as': 'marketplaceitem',
                'in': {
                  _id: '$$marketplaceitem._id',
                  collection: '$$marketplaceitem.collection',
                  name: '$$marketplaceitem.name',
                  description: '$$marketplaceitem.description',
                  image: ['$$marketplaceitem.urlImage'],
                  contractAddress: '$$marketplaceitem.contractAddress',
                  chain: {
                    _id: '$$marketplaceitem.chain._id',
                    name: '$$marketplaceitem.chain.name',
                    image: '$$marketplaceitem.chain.image'
                  },
                  tag: {
                    $map: {
                      input: '$$marketplaceitem.tag',
                      as: 'tag',
                      in: {
                        _id: { $toString: '$$tag._id' },
                        name: '$$tag.name'
                      }
                    }
                  },
                  tokenStandard: '$$marketplaceitem.tokenStandard',
                  tokenId: '$$marketplaceitem.tokenId',
                  amount: '$$marketplaceitem.amount',
                  createdAt: { $toLong: '$$marketplaceitem.createdAt' },
                },
              }
            }
          }
        }]
      )
    }

    const dateTime = new Date().getTime()
    // Calculate priceStablecoin for each sell items.
    if (result[0]) {
      if (result[0].sell.currencyDefault.symbol != 'USDT' && result[0].sell.currencyDefault.symbol != null) {
        const getPrice = await getPriceRedis(result[0].sell.currencyDefault.symbol, 'USDT', 'kucoin')
        const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[0].sell.priceCurrency)).toFixed(2)
        getPrice ? result[0].sell.priceStablecoin = calPriceStablecoin.toString() : null
      }
      // Check if the user is the owner of the item.
      isOwner = result[0].sell.sellerId.equals(data.userId);
      // Check isOffer
      if (data.userId) {
        const checkIsOffer = await MarketplaceOfferModel.findOne({ sell: ObjectId(result[0].sell._id.toString()), buyer: ObjectId(data.userId.toString()) }).lean()
        isOffer = checkIsOffer ? true : false
      }

      // Count view
      await MarketplaceSellModel.findOneAndUpdate(
        { _id: result[0].sell._id },
        {
          $inc: {
            view: 1
          },
          updatedAt: dateTime,
        })
    }

    return {
      isOwner: isOwner,
      isBundle: isBundle,
      isOffer: isOffer,
      data: result[0] ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createMarketPlaceBuy = async (data: ICreateMarketPlaceBuy) => {
  try {
    // Check profile
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (!profileData) {
      throw `The user not found`
    }
    // Check conditions in sell
    const dataMarketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(data.sellId.toString())
    }).select({ isBuy: 1, isActive: 1, priceCurrency: 1, currencyDefault: 1, scSell: 1 }).lean()
    if (!dataMarketSell) {
      throw `sellId is not found`
    }
    if (dataMarketSell.isBuy == true) {
      throw `The item or bundle have sold out`
    }
    if (dataMarketSell.isActive == false) {
      throw `The item or bundle not available`
    }

    // Check if not exists in buy
    const dataMarketBuy = await MarketplaceBuyModel.findOne({ sell: data.sellId }).lean()
    if (dataMarketBuy && dataMarketSell.scSell != IS_SC_STATUS[1]) {
      throw `Can't buy this order now!`
    }

    // Create new MarketplaceBuy
    const result: any = new MarketplaceBuyModel({
      item: data.item,
      bundle: data.bundle,
      sell: data.sellId,
      txHash: data.txHash,
      buyer: profileData._id,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[9])

    const historyData = new MarketplaceHistoryModel({
      item: data.item,
      bundle: data.bundle,
      buy: result._doc._id,
      event: eventId,
      price: dataMarketSell.priceCurrency,
      currency: dataMarketSell.currencyDefault,
      to: profileData._id,
      statusSc: "Pending",
      messageSc: "message",
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: dateTime,
    })
    await historyData.save()

    return {
      data: {
        ...result._doc,
        message: `The transaction hash has been saved successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createCounterMarketPlaceOffer = async (data: ICreateCounterMarketPlaceOffer) => {
  try {
    // Check conditions in marketplace sell
    const marketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(data.sell.toString())
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1, sellerId: 1 }).lean()

    if (!marketSell) {
      throw `sellId is not found`
    }
    if (marketSell.isBuy == true) {
      throw `The item or bundle is sold out`
    }
    if (marketSell.isActive == false) {
      throw `The item or bundle is not available`
    }
    if (!marketSell.currencyDefault) {
      throw `currencyDefault is not found`
    }
    if (marketSell.isBuy == true) {
      throw ` The item or bundle has been sold`
    }
    let isBundle = false
    if (data.bundle) {
      isBundle = true
    }

    if (isBundle) {
      // Get bundle data and check if available
      const marketBundle = await MarketplaceBundleModel.findOne({
        _id: ObjectId(data.bundle.toString())
      }).select({ _id: 1, active: 1 }).lean()
      if (!marketBundle) {
        throw `bundle is not found`
      }
      if (marketBundle.active == false) {
        throw `The bundle is not available`
      }
    } else {
      // Get item data and check if available
      const marketItem = await MarketplaceItemModel.findOne({
        _id: ObjectId(data.item.toString())
      }).select({ _id: 1, active: 1 }).lean()
      if (!marketItem) {
        throw `item is not found`
      }
      if (marketItem.active == false) {
        throw `The item is not available`
      }
    }

    // Create a new MarketplaceOffer.
    const offerId = new ObjectId()
    const dateTime = new Date().getTime()
    const result: any = new MarketplaceOfferModel({
      _id: offerId,
      item: isBundle ? null : data.item,
      bundle: isBundle ? data.bundle : null,
      currencyDefault: marketSell.currencyDefault,
      priceCounter: data.priceCounter,
      from: data.userId,
      to: marketSell.sellerId,
      buyer: data.userId,
      seller: marketSell.sellerId,
      role: 'Buyer',
      sell: data.sell,
      isOffer: false,
      isScOffer: null,
      status: OFFER_STATUS[1],
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[11])

    const historyData = new MarketplaceHistoryModel({
      offer: result._id,
      item: isBundle ? null : data.item,
      bundle: isBundle ? data.bundle : null,
      sell: data.sell,
      event: eventId,
      price: data.priceCounter,
      currency: marketSell.currencyDefault,
      to: marketSell.sellerId,
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: dateTime,
    })
    await historyData.save()

    let arrayItem = []
    if (isBundle) {
      const allItemInBundle = await MarketplaceItemModel.find({ bundle: ObjectId(data.bundle.toString()) }).select({ _id: 1 }).lean()
      for (let i = 0; i < allItemInBundle.length; i++) {
        arrayItem.push(allItemInBundle[i]._id)
      }
    } else {
      arrayItem.push(data.item)
    }
    // Save data history offer
    const historyOfferData = new MarketplaceHistoryOfferModel({
      scStatus: null,
      item: arrayItem,
      bundle: isBundle ? data.bundle : null,
      from: data.userId,
      to: marketSell.sellerId,
      sell: data.sell,
      event: eventId,
      createdAt: dateTime,
      offer: result._id,
    })
    await historyOfferData.save()

    return {
      ...result._doc,
      message: `The offer was created to the marketplace successfully`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createMarketPlaceOffer = async (data: ICreateMarketPlaceOffer) => {
  try {
    // Check conditions in marketplace sell
    const marketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(data.sell.toString())
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1, sellerId: 1 }).lean()

    if (!marketSell) {
      throw `sellId is not found`
    }
    if (marketSell.isBuy == true) {
      throw `The item or bundle is sold out`
    }
    if (marketSell.isActive == false) {
      throw `The item or bundle is not available`
    }
    if (!marketSell.currencyDefault) {
      throw `currencyDefault is not found`
    }
    if (marketSell.isBuy == true) {
      throw ` The item or bundle has been sold`
    }

    let isBundle = false
    if (data.bundle) {
      isBundle = true
    }

    if (isBundle) {
      // Get bundle data and check if available
      const marketBundle = await MarketplaceBundleModel.findOne({
        _id: ObjectId(data.bundle.toString())
      }).select({ _id: 1, active: 1 }).lean()
      if (!marketBundle) {
        throw `bundle is not found`
      }
      if (marketBundle.active == false) {
        throw `The bundle is not available`
      }
    } else {
      // Get item data and check if available
      const marketItem = await MarketplaceItemModel.findOne({
        _id: ObjectId(data.item.toString())
      }).select({ _id: 1, active: 1 }).lean()
      if (!marketItem) {
        throw `item is not found`
      }
      if (marketItem.active == false) {
        throw `The item is not available`
      }
    }

    // Get profile to stamp in DB
    const toProfile = ProfileModel.findOne({
      _id: ObjectId(data.userId.toString())
    }).select({ _id: 1, name: 1 }).lean()
    if (!toProfile) {
      throw `profile 'to' is not found`
    }

    // Create a new MarketplaceOffer.
    const offerId = new ObjectId()
    const dateTime = new Date().getTime()
    const result: any = new MarketplaceOfferModel({
      _id: offerId,
      item: isBundle ? null : data.item,
      bundle: isBundle ? data.bundle : null,
      currencyDefault: marketSell.currencyDefault,
      priceOffer: data.priceOffer,
      from: data.userId,
      to: marketSell.sellerId,
      buyer: data.userId,
      seller: marketSell.sellerId,
      role: 'Buyer',
      sell: data.sell,
      isOffer: true,
      isScOffer: null,
      status: OFFER_STATUS[2],
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[10])

    const historyData = new MarketplaceHistoryModel({
      offer: result._id,
      item: isBundle ? null : data.item,
      bundle: isBundle ? data.bundle : null,
      sell: data.sell,
      event: eventId,
      price: data.priceOffer,
      currency: marketSell.currencyDefault,
      to: marketSell.sellerId,
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: dateTime,
    })
    await historyData.save()

    let arrayItem = []
    if (isBundle) {
      const allItemInBundle = await MarketplaceItemModel.find({ bundle: ObjectId(data.bundle.toString()) }).select({ _id: 1 }).lean()
      for (let i = 0; i < allItemInBundle.length; i++) {
        arrayItem.push(allItemInBundle[i]._id)
      }
    } else {
      arrayItem.push(data.item)
    }
    // Save data history offer
    const historyOfferData = new MarketplaceHistoryOfferModel({
      scStatus: null,
      item: arrayItem,
      bundle: isBundle ? data.bundle : null,
      from: data.userId,
      to: marketSell.sellerId,
      sell: data.sell,
      event: eventId,
      createdAt: dateTime,
      offer: result._id,
    })
    await historyOfferData.save()

    return {
      ...result._doc,
      message: `The offer was created to the marketplace successfully`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const acceptMarketPlaceOffer = async (data: IAcceptMarketPlaceOffer) => {
  try {
    // Check conditions in marketplace offer
    const marketOffer = await MarketplaceOfferModel.findOne({
      _id: ObjectId(data.offer.toString())
    }).lean()
    const isBundle = marketOffer.bundle ? true : false

    if (!marketOffer) {
      throw `Offer is not found`
    }
    if (marketOffer.status == OFFER_STATUS[3] && marketOffer.isCompleted == true) {
      throw `Offer is already accepted`
    }
    if (marketOffer.role != 'Seller') {
      throw `Offer is invalid`
    }
    if (marketOffer.to.toString() != data.userId.toString()) {
      throw `You do not have permission to accept this offer`
    }

    if (isBundle) {
      // Get bundle data and check if available
      const marketBundle = await MarketplaceBundleModel.findOne({
        _id: ObjectId(marketOffer.bundle.toString())
      }).select({ _id: 1, active: 1 }).lean()
      if (!marketBundle.active) {
        `The item or bundle not available`
      }
    } else {
      // Get item data and check if available
      const marketItem = await MarketplaceItemModel.findOne({
        _id: ObjectId(marketOffer.item.toString())
      }).select({ _id: 1, active: 1 }).lean()
      if (!marketItem.active) {
        `The item or bundle not available`
      }
    }

    // Check conditions in marketplace sell
    const marketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(marketOffer.sell.toString())
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1, sellerId: 1, scCancel: 1, scSell: 1 }).lean()

    if (marketSell.isBuy) {
      throw `The item or bundle have sold out`
    }
    if (marketSell.scCancel && marketSell.scCancel == IS_SC_STATUS[2]) {
      throw `The item or bundle not available`
    }
    if (marketSell.scSell && marketSell.scSell != IS_SC_STATUS[2]) {
      throw `The item or bundle not available`
    }

    // Create a new MarketplaceBuy.
    const dateTime = new Date().getTime()
    const result: any = new MarketplaceBuyModel({
      item: isBundle ? null : marketOffer.item,
      bundle: isBundle ? marketOffer.bundle : null,
      sell: marketOffer.sell,
      scOffer: IS_SC_STATUS[0],
      txHashOffer: data.txHashOffer,
      buyer: data.userId,
      offer: data.offer,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[12])

    const historyData = new MarketplaceHistoryModel({
      offer: ObjectId(data.offer.toString()),
      item: isBundle ? null : marketOffer.item,
      bundle: isBundle ? marketOffer.bundle : null,
      sell: marketOffer.sell,
      event: eventId,
      price: marketOffer.priceOffer ? marketOffer.priceOffer : marketOffer.priceCounter,
      currency: marketSell.currencyDefault,
      to: marketSell.sellerId,
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: dateTime,
    })
    await historyData.save()

    let arrayItem = []
    if (isBundle) {
      const allItemInBundle = await MarketplaceItemModel.find({ bundle: ObjectId(marketOffer.bundle.toString()) }).select({ _id: 1 }).lean()
      for (let i = 0; i < allItemInBundle.length; i++) {
        arrayItem.push(allItemInBundle[i]._id)
      }
    } else {
      arrayItem.push(marketOffer.item)
    }
    // Save data history offer
    const historyOfferData = new MarketplaceHistoryOfferModel({
      scStatus: null,
      item: arrayItem,
      bundle: isBundle ? marketOffer.bundle : null,
      from: data.userId,
      to: marketSell.sellerId,
      sell: marketOffer.sell,
      event: eventId,
      createdAt: dateTime,
      offer: ObjectId(data.offer.toString())
    })
    await historyOfferData.save()

    return {
      data: {
        ...result._doc,
        message: `The transaction hash has been saved successfully.`
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateMarketPlaceOffer = async (data: IUpdateMarketPlaceOffer) => {
  try {
    // Check conditions in marketplace offer
    const marketOffer = await MarketplaceOfferModel.findOne({
      _id: ObjectId(data.offer.toString()),
      isOffer: true,
      txHashCreate: null
    }).lean()
    const isBundle = marketOffer.bundle ? true : false

    if (!marketOffer) {
      throw `Offer is not found or Offer is invalid`
    }
    if (marketOffer.status != OFFER_STATUS[2]) {
      throw `Cannot update offer`
    }
    if (marketOffer.role != 'Buyer') {
      throw `Offer is invalid`
    }
    if (marketOffer.from.toString() != data.userId.toString()) {
      throw `You do not have permission to update this offer`
    }

    if (isBundle) {
      // Get bundle data and check if available
      const marketBundle = await MarketplaceBundleModel.findOne({
        _id: ObjectId(marketOffer.bundle.toString())
      }).select({ _id: 1, active: 1 }).lean()
      if (!marketBundle.active) {
        `The item or bundle not available`
      }
    } else {
      // Get item data and check if available
      const marketItem = await MarketplaceItemModel.findOne({
        _id: ObjectId(marketOffer.item.toString())
      }).select({ _id: 1, active: 1 }).lean()
      if (!marketItem.active) {
        `The item or bundle not available`
      }
    }

    // Check conditions in marketplace sell
    const marketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(marketOffer.sell.toString())
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1, sellerId: 1, scCancel: 1, scSell: 1 }).lean()

    if (marketSell.isBuy) {
      throw `The item or bundle have sold out`
    }
    if (marketSell.scCancel && marketSell.scCancel == IS_SC_STATUS[2]) {
      throw `The item or bundle not available`
    }
    if (marketSell.scSell && marketSell.scSell != IS_SC_STATUS[2]) {
      throw `The item or bundle not available`
    }

    // Update MarketplaceOffer Data in DB
    const dateTime = new Date().getTime()
    const result: any = await MarketplaceOfferModel.findOneAndUpdate({
      _id: ObjectId(data.offer.toString()),
    }, {
      priceOffer: data.priceOffer,
      updatedAt: dateTime
    }, { new: true })

    const eventId = await getEventId(EVENT_NAME[13])

    const historyData = new MarketplaceHistoryModel({
      offer: ObjectId(data.offer.toString()),
      item: isBundle ? null : marketOffer.item,
      bundle: isBundle ? marketOffer.bundle : null,
      sell: marketOffer.sell,
      event: eventId,
      price: marketOffer.priceOffer ? marketOffer.priceOffer : marketOffer.priceCounter,
      currency: marketSell.currencyDefault,
      to: marketSell.sellerId,
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: dateTime,
    })
    await historyData.save()

    let arrayItem = []
    if (isBundle) {
      const allItemInBundle = await MarketplaceItemModel.find({ bundle: ObjectId(marketOffer.bundle.toString()) }).select({ _id: 1 }).lean()
      for (let i = 0; i < allItemInBundle.length; i++) {
        arrayItem.push(allItemInBundle[i]._id)
      }
    } else {
      arrayItem.push(marketOffer.item)
    }
    // Save data history offer
    const historyOfferData = new MarketplaceHistoryOfferModel({
      scStatus: null,
      item: arrayItem,
      bundle: isBundle ? marketOffer.bundle : null,
      from: data.userId,
      to: marketSell.sellerId,
      sell: marketOffer.sell,
      event: eventId,
      createdAt: dateTime,
      offer: ObjectId(data.offer.toString())
    })
    await historyOfferData.save()

    return {
      data: {
        ...result._doc,
        message: `The offer was updated to the marketplace successfully.`
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listRandomMarketPlace = async (data: IListMarketPlace) => {
  try {
    // Set limit
    const limit = data.limit ? data.limit : 10
    // Get data from MarketplaceSell Randomly
    let result = await MarketplaceSellModel.aggregate([
      {
        $match: {
          _id: ObjectId("6482ebe6e9972c0011920f85"),
          isBuy: false,
          isActive: true,
          scSell: {
            $ne:
              IS_SC_STATUS[1]
          },
          $or: [{
            ending: null
          }, {
            ending: 0
          }, {
            ending:
              { '$gte': new Date() }
          }]
        }
      },
      { $sample: { size: limit } },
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
            id: "$_id",
            currencyDefault: { $ifNull: ["$currencyDefault.symbol", null] },
            priceCurrency: { $toDouble: "$priceCurrency" },
            iconCurrency: { $ifNull: ["$currencyDefault.image", null] },
          },
          bundle: {
            id: { $ifNull: ["$marketplacebundle._id", null] },
            name: { $ifNull: ["$marketplacebundle.name", null] },
            description: { $ifNull: ["$marketplacebundle.description", null] },
            image: { $ifNull: ["$marketplacebundle.image", null] },
          },
          item: {
            id: { $ifNull: ["$marketplaceitem._id", null] },
            chain: { $ifNull: ["$marketplaceitem.chain", null] },
            contractAddress: { $ifNull: ["$marketplaceitem.contractAddress", null] },
            tokenStandard: { $ifNull: ["$marketplaceitem.tokenStandard", null] },
            tokenId: { $ifNull: ["$marketplaceitem.tokenId", null] },
            name: { $ifNull: ["$marketplaceitem.name", null] },
            description: { $ifNull: ["$marketplaceitem.description", null] },
            image: { $ifNull: ["$marketplaceitem.urlImage", null] },
          },
          isBundle: {
            $cond: [
              { $ifNull: ['$marketplacebundle', false] },
              true,
              false
            ]
          }
        }
      },
    ]
    )

    if (result.length > 0) {
      // calculate priceStablecoin
      for (let index = 0; index < result.length; index++) {
        if (result[index].sell.currencyDefault != 'USDT' && result[index].sell.currencyDefault != null) {
          const getPrice = await getPriceRedis(result[index].sell.currencyDefault, 'USDT', 'kucoin')
          const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[index].sell.priceCurrency)).toFixed(2)
          getPrice ? result[index].sell.priceStablecoin = calPriceStablecoin.toString() : null
        }
      }
    }

    return {
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const detailMarketPlaceOfferList = async (data: IDetailMarketPlaceOfferList) => {
  try {
    // Initialize the query,search,page objects.
    let query: any = {}
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Check whether there is a bundle or an item
    if (data.isBundle == true || data.isBundle == "true") {
      query.bundle = ObjectId(data.itemOrBundelId)
    } else {
      query.item = ObjectId(data.itemOrBundelId)
    }

    // Get the total count.
    const count = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: query
        },
        {
          $group: {
            _id: '$buyer',
            firstDoc: { $first: '$$ROOT' }
          }
        },
        {
          $replaceRoot: { newRoot: '$firstDoc' }
        },
        {
          $count: "total"
        }
      ]
    )

    // Get the result from offer model.
    const resultOffer = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: query
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "from",
            "foreignField": "_id",
            "as": "from"
          }
        },
        { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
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
          $group: {
            _id: '$buyer',
            firstDoc: { $first: '$$ROOT' }
          }
        },
        {
          $replaceRoot: { newRoot: '$firstDoc' }
        },
        {
          $sort: { createdAt: -1 }
        },
        {
          $skip: skip
        },
        {
          $limit: limit
        },
        {
          $project:
          {
            _id: 1,
            priceOffer: 1,
            currencyDefault: {
              _id: "$currencyDefault._id",
              addressCoin: "$currencyDefault.addressCoin",
              symbol: "$currencyDefault.symbol",
              image: "$currencyDefault.image",
            },
            difference: 1,
            from: {
              _id: "$from._id",
              name: "$from.name",
              image: "$from.image",
            },
            priceCounter: 1,
            createdAt: { $toLong: "$updatedAt" },
            updatedAt: { $toLong: "$updatedAt" },
          },
        },
      ]
    )

    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: resultOffer.length > 0 ? resultOffer : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listMarketPlace,
  detailMarketPlaceSell,
  createMarketPlaceBuy,
  createCounterMarketPlaceOffer,
  createMarketPlaceOffer,
  acceptMarketPlaceOffer,
  updateMarketPlaceOffer,
  listRandomMarketPlace,
  detailMarketPlaceOfferList
}