
import MarketplaceSellModel from "../../../models/marketplaceSell"
import ChainModel from "../../../models/chain"
import StableCoinModel from "../../../models/stableCoin"
import MarketBundleModel from "../../../models/marketplaceBundle"
import MarketplaceItemModel from "../../../models/marketplaceItem"
import MarketplaceOfferModel from "../../../models/marketplaceOffer"
import MarketplaceHistoryModel from "../../../models/marketplaceHistory"
import serviceChargeModel from "../../../models/serviceCharge"
import { validateDateTime } from "../../../utils/marketplace/marketplaceSell"
import {
  IListSell,
  IQueryListSell,
  IUpdateMarketPlaceSell,
  ICancelMarketPlaceSell,
  ICreateMarketPlaceSell,
  IDetailMarketPlaceSellAgain,
  IListMarketPlaceSellExpire,
  IListMarketPlaceSellError,
  IDetailMarketPlaceSellError
} from "../../../types/seller"
import { prepareQuery } from "../../../helpers/query"
import {
  QUANTITY,
  IS_SC_STATUS,
  TOKEN_STANDARD,
  TYPE_SELL,
  SORT,
  EVENT_NAME,
  WAITING_SORT,
  TYPE
} from "../../../consts/marketplace"
import {
  checkQuantity,
  checkTypeSell,
  checkSorting
} from "../../../utils/marketplace/marketplaceSell"
import {
  sortMarketplace,
  getEventId,
  insertCollection
} from "../../../helpers/marketplace"
import { getPriceRedis } from "../../../helpers/waiting"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const updateMarketPlaceSell = async (data: IUpdateMarketPlaceSell) => {
  try {
    // Check currencyDefault is exists
    const chainData = ChainModel.findOne({ _id: data.currencyDefault })
    if (!chainData) {
      throw `The currency not found!, Please try again.`
    }
    // Validate ending must be greater than today
    if (data.ending != 0) {
      await validateDateTime(data.ending)
    }
    // Check sell data is exists
    const dataSell = await MarketplaceSellModel.findOne({ _id: data.sellId }).lean()
    if (!dataSell) {
      throw `Sell id is not found!. Please try again.`
    }
    // Check owner of marketplace sell
    if (dataSell && dataSell.sellerId.toString() != data.userId.toString()) {
      throw `Unable to update because delete permissions are invalid!. Please try again.`
    }
    // Prepare sell data to save
    const dataToSave = {
      typeSell: (!data.ending) ? TYPE_SELL[0] : TYPE_SELL[1],
      currencyDefault: data.currencyDefault ? data.currencyDefault : dataSell.currencyDefault,
      priceCurrency: data.priceCurrency ? data.priceCurrency : dataSell.priceCurrency,
      ending: (!data.ending) ? null : data.ending,
      txHashPrice: data.txHashPrice ? data.txHashPrice : null,
      txHashTime: data.txHashTime ? data.txHashTime : null,
      scPrice: data.txHashPrice ? IS_SC_STATUS[0] : null,
      scTime: data.txHashTime ? IS_SC_STATUS[0] : null,
      createdAt: new Date().getTime(),
      updatedAt: new Date().getTime()
    }
    // Update sell data in DB
    const result = await MarketplaceSellModel.findOneAndUpdate(
      {
        _id: data.sellId,
        sellerId: data.userId
      },
      dataToSave
      , { new: true })

    await MarketplaceOfferModel.updateMany({
      sell: ObjectId(data.sellId.toString())
    }, {
      $set: {
        isActive: false,
      }
    })

    const eventId = await getEventId(EVENT_NAME[7])
    // Create a new MarketplaceHistory and save it to DB.
    const historyData = new MarketplaceHistoryModel({
      item: dataSell.bundle ? null : dataSell.item,
      bundle: dataSell.bundle ? dataSell.bundle : null,
      sell: result._id,
      event: eventId,
      price: dataToSave.priceCurrency,
      currency: dataToSave.currencyDefault,
      statusSc: 'Pending',
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: new Date(),
    })
    await historyData.save()

    return {
      data: {
        currencyDefault: result.currencyDefault,
        priceCurrency: result.priceCurrency,
        ending: new Date(data.ending).getTime(),
        txHashPrice: result.txHashPrice,
        txHashTime: result.txHashTime,
        scPrice: result.scPrice,
        scTime: result.scTime,
        updatedAt: new Date(result.updatedAt).getTime(),
        message: `The transaction has been successfully updated. The system will take some time to process.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listSellMarketPlace = async (data: IListSell) => {
  try {
    let query: IQueryListSell = {}
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? await sortMarketplace(data.sort, false) : { "createdAt": -1 }
    const collation = (data.sort != SORT[0] && data.sort != SORT[1] && data.sort != SORT[2] && data.sort != SORT[6])
      ? JSON.parse('{"locale": "en_US", "numericOrdering": true}') : {}
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Check if sorting is valid.
    if (!await checkSorting(data.sort)) {
      throw `sort is invalid.`
    }
    // if sort is Recently sold add isBuy = true to query
    if (data.sort && data.sort == SORT[1]) {
      query.isBuy = true
    }
    // if sort is Ending soon add ending to query
    if (data.sort && data.sort == SORT[2]) {
      query.ending = { '$gte': new Date().getTime() }
    }
    // Check if quantity is valid.
    if (!await checkQuantity(data.quantity)) {
      throw `quantity is wrong`
    }
    // set isBundles due to quantity
    if (data.quantity != QUANTITY[0]) {
      query.isBundles = data.quantity == QUANTITY[2] ? true : false
    }
    // Filter name
    if (
      data &&
      data.search
    ) {
      query.name = { '$regex': await prepareQuery(data.search), '$options': 'i' }
    }
    // Filter currencyDefault
    if (
      data &&
      data.currency
    ) {
      query.currencyDefault = { '$regex': await prepareQuery(data.currency), '$options': 'i' }
    }
    // Filter priceMin and priceMax
    const priceMin = data.priceMin ? data.priceMin : null
    const priceMax = data.priceMax ? data.priceMax : null
    if (priceMin) {
      query["priceCurrency"] = { '$gte': Number(priceMin) };
    }
    if (priceMax) {
      query["priceCurrency"] = { ...query["priceCurrency"], '$lte': Number(priceMax) };
    }
    // Count marketplace sell
    const count = await MarketplaceSellModel.aggregate(
      [
        {
          "$lookup":
          {
            "from": "marketplaceitems",
            "localField": "item",
            "foreignField": "_id",
            "as": "marketplaceitem"
          }
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplacebundles",
            "localField": "bundle",
            "foreignField": "_id",
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplacebundles",
            "localField": "bundle",
            "foreignField": "_id",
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
            "from": "profiles",
            "localField": "sellerId",
            "foreignField": "_id",
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
        {
          $project:
          {
            _id: 0,
            id: {
              $ifNull: ["$marketplacebundle._id", "$marketplaceitem._id"]
            },
            name: {
              $ifNull: ["$marketplacebundle.name", "$marketplaceitem.name"]
            },
            description: {
              $ifNull: ["$marketplacebundle.name", "$marketplaceitem.description"]
            },
            image: [{
              $ifNull: ["$marketplacebundle.image", "$marketplaceitem.urlImage"]
            }],
            nameOwner: "$profile.name",
            currencyDefault: "$currencyDefault.symbol",
            currencyStablecoin: "$currencyStablecoin.symbol",
            price: 1,
            priceCurrency: { $toDouble: "$priceCurrency" },
            priceStablecoin: 1,
            isBuy: 1,
            ending: { $toLong: "$ending" },
            isBundles: { $cond: ["$marketplaceitem.name", false, true] },
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" }
          }
        },
        {
          $match: query
        },
        {
          $count: "total"
        }
      ]
    )
    // Get marketplace sell list
    const result = await MarketplaceSellModel.aggregate(
      [
        {
          "$lookup":
          {
            "from": "marketplaceitems",
            "localField": "item",
            "foreignField": "_id",
            "as": "marketplaceitem"
          }
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplacebundles",
            "localField": "bundle",
            "foreignField": "_id",
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplacebundles",
            "localField": "bundle",
            "foreignField": "_id",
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
            "from": "profiles",
            "localField": "sellerId",
            "foreignField": "_id",
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
        {
          $project:
          {
            _id: 0,
            id: {
              $ifNull: ["$marketplacebundle._id", "$marketplaceitem._id"]
            },
            name: {
              $ifNull: ["$marketplacebundle.name", "$marketplaceitem.name"]
            },
            description: {
              $ifNull: ["$marketplacebundle.name", "$marketplaceitem.description"]
            },
            image: [{
              $ifNull: ["$marketplacebundle.image", "$marketplaceitem.urlImage"]
            }],
            tokenId: {
              $ifNull: ["$marketplaceitem.tokenId", null]
            },
            nameOwner: "$profile.name",
            currencyDefault: "$currencyDefault.symbol",
            currencyStablecoin: "$currencyStablecoin.symbol",
            price: 1,
            priceCurrency: { $toDouble: "$priceCurrency" },
            priceStablecoin: 1,
            isBuy: "$isBuy",
            ending: { $toLong: "$ending" },
            isBundles: { $cond: ["$marketplaceitem.name", false, true] },
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" }
          }
        },
        {
          $match: query
        },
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
    ).collation(collation)
    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const cancelMarketPlaceSell = async (data: ICancelMarketPlaceSell) => {
  try {
    // Check sell is exists
    const dataSell = await MarketplaceSellModel.findOne({ _id: data.sellId }).select({ _id: 1, sellerId: 1, bundle: 1, item: 1 }).lean()
    if (!dataSell) {
      throw `Sell id is not found!. Please try again.`
    }
    // Check sell owner
    if (dataSell && dataSell.sellerId.toString() != data.userId.toString()) {
      throw `Unable to cancel because permissions are invalid!. Please try again.`
    }
    // Update sell data in DB
    const result = await MarketplaceSellModel.findOneAndUpdate(
      {
        _id: data.sellId,
        sellerId: data.userId
      }, {
      txHashCancel: data.txHashCancel,
      scCancel: IS_SC_STATUS[0],
      updatedAt: new Date().getTime()
    }, { new: true })

    const eventId = await getEventId(EVENT_NAME[8])
    // Create a new MarketplaceHistory and save it to DB.
    const historyData = new MarketplaceHistoryModel({
      item: dataSell.bundle ? null : dataSell.item,
      bundle: dataSell.bundle ? dataSell.bundle : null,
      sell: result._id,
      event: eventId,
      price: result.priceCurrency,
      currency: result.currencyDefault,
      statusSc: 'Pending',
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: new Date(),
    })
    await historyData.save()

    return {
      data: {
        txHashCancel: result.txHashCancel,
        updatedAt: new Date(result.updatedAt).getTime(),
        message: `The transaction has been successfully cancel. The system will take some time to process.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createMarketPlaceSell = async (data: ICreateMarketPlaceSell) => {
  try {
    const dateTime = new Date().getTime()
    let checkPermission = true
    if (data.bundle) {
      // Check bundle is duplicate
      const checkSellDup = await MarketplaceSellModel.findOne({ bundle: data.bundle, isActive: true }).lean()
      if (checkSellDup) {
        throw `The bundle is duplicate.`
      }
      // Check bundle is exists
      const bundleData = await MarketBundleModel.findOne({ _id: ObjectId(data.bundle) }).lean()
      if (!bundleData) {
        throw `The bundle not found.`
      }
      // Check owner of bundle
      if (bundleData.createdBy.toString() != data.userId.toString()) {
        checkPermission = false
      }
    } else {
      // Check item is duplicate
      const checkSellDup = await MarketplaceSellModel.findOne({ item: data.item[0].id, isActive: true }).lean()
      if (checkSellDup) {
        throw `The item is duplicate.`
      }
      // Check item is exists
      const itemData = await MarketplaceItemModel.findOne({ _id: data.item[0].id }).lean()
      if (!itemData) {
        throw `The item not found.`
      }
      // Check owner of item
      if (itemData.sellerId.toString() != data.userId.toString()) {
        checkPermission = false
      }
    }
    // Check owner of item or bundle
    if (!checkPermission) {
      throw `Unable to update because delete permissions are invalid!. Please try again.`
    }
    // Check type sell is valid
    if (!await checkTypeSell(data.typeSell)) {
      throw `The sell type is invalid.`
    }
    // Check currencyDefault is exists
    const stableCoinData = await StableCoinModel.findOne({ _id: data.currencyDefault }).lean()
    if (!stableCoinData) {
      throw `The system does not support this currency yet.`
    }
    // if typeSell is timedAuction validate ending
    if (data.typeSell == TYPE_SELL[1]) {
      await validateDateTime(data.ending)
    }
    let itemChain = null
    for (let i = 0; i < data.item.length; i++) {
      // Check each item is exists
      const checkTokenStandard = await MarketplaceItemModel.findOne({ _id: data.item[i].id }).lean()
      if (!checkTokenStandard) {
        throw `One of item in array is not found.`
      }
      // Check tokenStandard conditions ("ERC-721", "ERC-1155")
      if (checkTokenStandard.tokenStandard == TOKEN_STANDARD[0] && data.item[i].amount > 1) {
        throw `The number of NFT types supplied is invalid.`
      }
      itemChain = checkTokenStandard.chain ? checkTokenStandard.chain : null
      await insertCollection(checkTokenStandard.contractAddress, checkTokenStandard.chain, checkTokenStandard.tokenStandard, checkTokenStandard.urlImage)
    }
    // Update all items in DB
    for (let j = 0; j < data.item.length; j++) {
      await MarketplaceItemModel.findOneAndUpdate(
        {
          _id: data.item[j].id
        },
        {
          amount: data.item[j].amount
        }
      )
    }
    const eventId = await getEventId(EVENT_NAME[6])
    const serviceChargeId = await serviceChargeModel.findOne({ event: eventId }).select({ _id: 1 }).lean()
    // Create a new MarketplaceSell and save it to DB.
    const result: any = new MarketplaceSellModel({
      item: data.bundle ? null : data.item[0].id,
      bundle: data.bundle ? data.bundle : null,
      typeSell: data.typeSell,
      txHash: data.txHash,
      priceCurrency: data.priceCurrency,
      currencyDefault: data.currencyDefault,
      serviceCharge: serviceChargeId._id,
      ending: data.ending,
      scSell: IS_SC_STATUS[0],
      sellerId: data.userId,
      chain: itemChain,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()
    // Create a new MarketplaceHistory and save it to DB.
    const historyData = new MarketplaceHistoryModel({
      item: data.bundle ? null : data.item[0].id,
      bundle: data.bundle ? data.bundle : null,
      sell: result._id,
      event: eventId,
      price: result.priceCurrency,
      currency: result.currencyDefault,
      statusSc: 'Pending',
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: new Date(),
    })
    await historyData.save()

    return {
      data: {
        ...result._doc,
        message: `The transaction has been successfully created. The system will take some time to process.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailMarketPlaceSellAgain = async (data: IDetailMarketPlaceSellAgain) => {
  try {
    let result = null
    let isOwner = false
    const isBundle = data.isBundle == 'true' ? true : false
    if (!isBundle) {
      // Get marketplace sell data in case Item
      result = await MarketplaceSellModel.aggregate(
        [{
          $match: {
            item: ObjectId(data.id.toString()),
            isActive: true,
            isBuy: false,
            ending: { $lte: new Date() }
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
              currencyStablecoin: "$currencyStablecoin.symbol",
              priceCurrency: "$priceCurrency",
              iconCurrency: "$currencyDefault.image",
              iconStablecoin: "$currencyStablecoin.image",
              typeSell: "$typeSell",
              serviceCharge: {
                $ifNull: ["$serviceCharge.serviceCharge", null]
              },
              creatorFee: {
                $ifNull: ["$serviceCharge.creatorFee", null]
              },
              scSellId: "$scSellId",
              ending: { $toLong: "$ending" },
              sellerId: "$sellerId",
              scSell: "$scSell"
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
      // Get marketplace sell data in case bundle
      result = await MarketplaceSellModel.aggregate(
        [{
          $match: {
            bundle: ObjectId(data.id.toString()),
            isActive: true,
            isBuy: false,
            ending: { $lte: new Date() }
          }
        },
        {
          "$lookup":
          {
            "from": "marketplaceitems",
            "localField": "bundle",
            "foreignField": "bundle",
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
              currencyStablecoin: "$currencyStablecoin.symbol",
              priceCurrency: "$priceCurrency",
              iconCurrency: "$currencyDefault.image",
              iconStablecoin: "$currencyStablecoin.image",
              typeSell: "$typeSell",
              serviceCharge: {
                $ifNull: ["$serviceCharge.serviceCharge", null]
              },
              creatorFee: {
                $ifNull: ["$serviceCharge.creatorFee", null]
              },
              scSellId: "$scSellId",
              ending: { $toLong: "$ending" },
              sellerId: "$sellerId",
              scSell: "$scSell"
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
    // Calculate and set stablecoin prices.
    if (result[0]) {
      if (result[0].sell.currencyDefault.symbol != 'USDT' && result[0].sell.currencyDefault.symbol != null) {
        const getPrice = await getPriceRedis(result[0].sell.currencyDefault.symbol, 'USDT', 'kucoin')
        const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[0].sell.priceCurrency)).toFixed(2)
        getPrice ? result[0].sell.priceStablecoin = calPriceStablecoin.toString() : null
      }
      isOwner = result[0].sell.sellerId.equals(data.userId);
    }
    // Check item or bundle is exists
    if (!result[0]) {
      throw `Data not found!. Please try again.`
    }
    // Check owner of item or bundle
    else if (result[0] && !isOwner) {
      throw `You are not the owner.`
    }

    return {
      isBundle: isBundle,
      data: result[0] ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMarketPlaceSellExpire = async (data: IListMarketPlaceSellExpire) => {
  try {
    let query: IQueryListSell = {}
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Check if sorting is valid.
    if (data.sort && !WAITING_SORT.includes(data.sort)) {
      throw `sort is invalid.`
    }
    const sort = data.sort == WAITING_SORT[0] ? { "sell.createdAt": 1 } : { "sell.createdAt": -1 }
    // Check if type is valid.
    if (data.type && !TYPE.includes(data.type)) {
      throw `Invalid type`
    }
    // Filter type item or bundle
    let type = {}
    if (data.type) {
      if (data.type == TYPE[0]) {
        type = {
          "item": {
            "$ne": null
          }
        }
      }
      else if (data.type == TYPE[1]) {
        type = {
          "bundle": {
            "$ne": null
          }
        }
      }
    }
    // Filter name item or bundle
    let search: any = { $match: {} }
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          $or: [{
            'item.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }, {
            'bundle.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }]
        }
      }
    }
    // Filter scSell and ending
    query["sell.scSell"] = IS_SC_STATUS[2]
    query["sell.ending"] = { $lte: new Date().getTime() }
    // Count marketplace item or bundle in sell
    const count = await MarketplaceSellModel.aggregate(
      [
        {
          $match: {
            sellerId: data.userId,
            isActive: true,
            isBuy: false
          }
        },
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
                  "as": "ownerItem"
                }
              },
              { "$unwind": { "path": "$ownerItem", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          }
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
                  "as": "ownerBundle"
                }
              },
              { "$unwind": { "path": "$ownerBundle", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          $match: type
        },
        {
          $project:
          {
            _id: 0,
            isBundle: { $cond: ["$bundle", true, false] },
            sell: {
              _id: {
                $ifNull: ["$_id", null]
              },
              scSell: {
                $ifNull: ["$scSell", null]
              },
              currencyDefault: {
                $ifNull: ["$currencyDefault.symbol", null]
              },
              currencyStablecoin: {
                $ifNull: ["$currencyStablecoin.symbol", null]
              },
              defaultIcon: {
                $ifNull: ["$currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$currencyStablecoin.image", null]
              },
              priceCurrency: {
                $ifNull: [{ $toDouble: "$priceCurrency" }, null]
              },
              isBuy: {
                $ifNull: ["$isBuy", null]
              },
              ending: {
                $ifNull: [{ $toLong: "$ending" }, null]
              },
              createdAt: {
                $ifNull: [{ $toLong: "$createdAt" }, null]
              },
              updatedAt: {
                $ifNull: [{ $toLong: "$updatedAt" }, null]
              },
              priceStablecoin: null
            },
            item: {
              id: {
                $ifNull: ["$marketplaceitem._id", null]
              },
              name: {
                $ifNull: ["$marketplaceitem.name", null]
              },
              image: {
                $ifNull: ["$marketplaceitem.urlImage", null]
              },
              tokenId: {
                $ifNull: ["$marketplaceitem.tokenId", null]
              },
              tokenStandard: {
                $ifNull: ["$marketplaceitem.tokenStandard", null]
              },
              bundle: {
                $ifNull: ["$marketplaceitem.bundle", null]
              },
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", null]
              }
            },
            bundle: {
              id: {
                $ifNull: ["$marketplacebundle._id", null]
              },
              name: {
                $ifNull: ["$marketplacebundle.name", null]
              },
              image: {
                $ifNull: ["$marketplacebundle.image", null]
              },
              description: {
                $ifNull: ["$marketplacebundle.description", null]
              },
              nameOwner: {
                $ifNull: ["$marketplacebundle.ownerBundle.name", null]
              }
            },
          }
        },
        {
          $match: query
        },
        {
          ...search
        },
        {
          $count: 'total'
        }
      ]
    )
    // Get marketplace item or bundle in sell
    const result = await MarketplaceSellModel.aggregate(
      [
        {
          $match: {
            sellerId: data.userId,
            isActive: true,
            isBuy: false
          }
        },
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
                  "as": "ownerItem"
                }
              },
              { "$unwind": { "path": "$ownerItem", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          }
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
                  "as": "ownerBundle"
                }
              },
              { "$unwind": { "path": "$ownerBundle", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          $match: type
        },
        {
          $project:
          {
            _id: 0,
            isBundle: { $cond: ["$bundle", true, false] },
            sell: {
              _id: {
                $ifNull: ["$_id", null]
              },
              scSell: {
                $ifNull: ["$scSell", null]
              },
              currencyDefault: {
                $ifNull: ["$currencyDefault.symbol", null]
              },
              currencyStablecoin: {
                $ifNull: ["$currencyStablecoin.symbol", null]
              },
              defaultIcon: {
                $ifNull: ["$currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$currencyStablecoin.image", null]
              },
              priceCurrency: {
                $ifNull: [{ $toDouble: "$priceCurrency" }, null]
              },
              isBuy: {
                $ifNull: ["$isBuy", null]
              },
              ending: {
                $ifNull: [{ $toLong: "$ending" }, null]
              },
              createdAt: {
                $ifNull: [{ $toLong: "$createdAt" }, null]
              },
              updatedAt: {
                $ifNull: [{ $toLong: "$updatedAt" }, null]
              },
              priceStablecoin: null
            },
            item: {
              id: {
                $ifNull: ["$marketplaceitem._id", null]
              },
              name: {
                $ifNull: ["$marketplaceitem.name", null]
              },
              image: {
                $ifNull: ["$marketplaceitem.urlImage", null]
              },
              tokenId: {
                $ifNull: ["$marketplaceitem.tokenId", null]
              },
              tokenStandard: {
                $ifNull: ["$marketplaceitem.tokenStandard", null]
              },
              bundle: {
                $ifNull: ["$marketplaceitem.bundle", null]
              },
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", null]
              }
            },
            bundle: {
              id: {
                $ifNull: ["$marketplacebundle._id", null]
              },
              name: {
                $ifNull: ["$marketplacebundle.name", null]
              },
              image: {
                $ifNull: ["$marketplacebundle.image", null]
              },
              description: {
                $ifNull: ["$marketplacebundle.description", null]
              },
              nameOwner: {
                $ifNull: ["$marketplacebundle.ownerBundle.name", null]
              }
            },
          }
        },
        {
          $match: query
        },
        {
          ...search
        },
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
    )
    // Calculate and set stablecoin prices.
    for (let i = 0; i < result.length; i++) {
      if (result[i].sell.currencyDefault != 'USDT' && result[i].sell.currencyDefault != null) {
        const getPrice = await getPriceRedis(result[i].sell.currencyDefault, 'USDT', 'kucoin')
        const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[i].sell.priceCurrency)).toFixed(2)
        getPrice ? result[i].sell.priceStablecoin = calPriceStablecoin.toString() : null
      }
    }

    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMarketPlaceSellError = async (data: IListMarketPlaceSellError) => {
  try {
    let query: any = {}
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Check if sorting is valid.
    if (data.sort && !WAITING_SORT.includes(data.sort)) {
      throw `sort is invalid.`
    }
    const sort = data.sort == WAITING_SORT[0] ? { "sell.createdAt": 1 } : { "sell.createdAt": -1 }
    // Check if type is valid.
    if (data.type && !TYPE.includes(data.type)) {
      throw `Invalid type`
    }
    // Filter type item or bundle
    let type = {}
    if (data.type) {
      if (data.type == TYPE[0]) {
        type = {
          "item": {
            "$ne": null
          }
        }
      }
      else if (data.type == TYPE[1]) {
        type = {
          "bundle": {
            "$ne": null
          }
        }
      }
    }
    // Filter name item or bundle
    let search: any = { $match: {} }
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          $or: [{
            'item.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }, {
            'bundle.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }]
        }
      }
    }
    // Count marketplace item or bundle in sell
    const count = await MarketplaceSellModel.aggregate(
      [
        {
          $match: { sellerId: data.userId, scSell: IS_SC_STATUS[1] }
        },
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
                  "as": "ownerItem"
                }
              },
              { "$unwind": { "path": "$ownerItem", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          }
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
                  "as": "ownerBundle"
                }
              },
              { "$unwind": { "path": "$ownerBundle", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          $match: type
        },
        {
          $project:
          {
            _id: 0,
            isBundle: { $cond: ["$bundle", true, false] },
            sell: {
              _id: {
                $ifNull: ["$_id", null]
              },
              scSell: {
                $ifNull: ["$scSell", null]
              },
              errorText: {
                $ifNull: ["$errorText", null]
              },
              currencyDefault: {
                $ifNull: ["$currencyDefault.symbol", null]
              },
              currencyStablecoin: {
                $ifNull: ["$currencyStablecoin.symbol", null]
              },
              defaultIcon: {
                $ifNull: ["$currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$currencyStablecoin.image", null]
              },
              priceCurrency: {
                $ifNull: [{ $toDouble: "$priceCurrency" }, null]
              },
              isBuy: {
                $ifNull: ["$isBuy", null]
              },
              ending: {
                $ifNull: [{ $toLong: "$ending" }, null]
              },
              createdAt: {
                $ifNull: [{ $toLong: "$createdAt" }, null]
              },
              updatedAt: {
                $ifNull: [{ $toLong: "$updatedAt" }, null]
              },
              priceStablecoin: null
            },
            item: {
              id: {
                $ifNull: ["$marketplaceitem._id", null]
              },
              name: {
                $ifNull: ["$marketplaceitem.name", null]
              },
              image: {
                $ifNull: ["$marketplaceitem.urlImage", null]
              },
              tokenId: {
                $ifNull: ["$marketplaceitem.tokenId", null]
              },
              tokenStandard: {
                $ifNull: ["$marketplaceitem.tokenStandard", null]
              },
              bundle: {
                $ifNull: ["$marketplaceitem.bundle", null]
              },
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", null]
              }
            },
            bundle: {
              id: {
                $ifNull: ["$marketplacebundle._id", null]
              },
              name: {
                $ifNull: ["$marketplacebundle.name", null]
              },
              image: {
                $ifNull: ["$marketplacebundle.image", null]
              },
              description: {
                $ifNull: ["$marketplacebundle.description", null]
              },
              nameOwner: {
                $ifNull: ["$marketplacebundle.ownerBundle.name", null]
              }
            },
          }
        },
        {
          $match: query
        },
        {
          ...search
        },
        {
          $count: 'total'
        }
      ]
    )
    // Get marketplace item or bundle in sell
    const result = await MarketplaceSellModel.aggregate(
      [
        {
          $match: { sellerId: data.userId, scSell: IS_SC_STATUS[1] }
        },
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
                  "as": "ownerItem"
                }
              },
              { "$unwind": { "path": "$ownerItem", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          }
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
                  "as": "ownerBundle"
                }
              },
              { "$unwind": { "path": "$ownerBundle", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          $match: type
        },
        {
          $project:
          {
            _id: 0,
            isBundle: { $cond: ["$bundle", true, false] },
            sell: {
              _id: {
                $ifNull: ["$_id", null]
              },
              scSell: {
                $ifNull: ["$scSell", null]
              },
              errorText: {
                $ifNull: ["$errorText", null]
              },
              currencyDefault: {
                $ifNull: ["$currencyDefault.symbol", null]
              },
              currencyStablecoin: {
                $ifNull: ["$currencyStablecoin.symbol", null]
              },
              defaultIcon: {
                $ifNull: ["$currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$currencyStablecoin.image", null]
              },
              priceCurrency: {
                $ifNull: [{ $toDouble: "$priceCurrency" }, null]
              },
              isBuy: {
                $ifNull: ["$isBuy", null]
              },
              ending: {
                $ifNull: [{ $toLong: "$ending" }, null]
              },
              createdAt: {
                $ifNull: [{ $toLong: "$createdAt" }, null]
              },
              updatedAt: {
                $ifNull: [{ $toLong: "$updatedAt" }, null]
              },
              priceStablecoin: null
            },
            item: {
              id: {
                $ifNull: ["$marketplaceitem._id", null]
              },
              name: {
                $ifNull: ["$marketplaceitem.name", null]
              },
              image: {
                $ifNull: ["$marketplaceitem.urlImage", null]
              },
              tokenId: {
                $ifNull: ["$marketplaceitem.tokenId", null]
              },
              tokenStandard: {
                $ifNull: ["$marketplaceitem.tokenStandard", null]
              },
              bundle: {
                $ifNull: ["$marketplaceitem.bundle", null]
              },
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", null]
              }
            },
            bundle: {
              id: {
                $ifNull: ["$marketplacebundle._id", null]
              },
              name: {
                $ifNull: ["$marketplacebundle.name", null]
              },
              image: {
                $ifNull: ["$marketplacebundle.image", null]
              },
              description: {
                $ifNull: ["$marketplacebundle.description", null]
              },
              nameOwner: {
                $ifNull: ["$marketplacebundle.ownerBundle.name", null]
              }
            },
          }
        },
        {
          $match: query
        },
        {
          ...search
        },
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
    )
    // Calculate and set stablecoin prices.
    for (let i = 0; i < result.length; i++) {
      if (result[i].sell.currencyDefault != 'USDT' && result[i].sell.currencyDefault != null) {
        const getPrice = await getPriceRedis(result[i].sell.currencyDefault, 'USDT', 'kucoin')
        const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[i].sell.priceCurrency)).toFixed(2)
        getPrice ? result[i].sell.priceStablecoin = calPriceStablecoin.toString() : null
      }
    }

    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailMarketPlaceSellError = async (data: IDetailMarketPlaceSellError) => {
  try {
    let result = null
    let isOwner = false
    const isBundle = data.isBundle == 'true' ? true : false
    if (!isBundle) {
      // Get marketplace sell data in case Item
      result = await MarketplaceSellModel.aggregate(
        [{
          $match: {
            item: ObjectId(data.id.toString()),
            isActive: true,
            scSell: IS_SC_STATUS[1]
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
              currencyStablecoin: "$currencyStablecoin.symbol",
              priceCurrency: "$priceCurrency",
              iconCurrency: "$currencyDefault.image",
              iconStablecoin: "$currencyStablecoin.image",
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
              scSell: "$scSell"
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
      // Get marketplace sell data in case bundle
      result = await MarketplaceSellModel.aggregate(
        [{
          $match: {
            bundle: ObjectId(data.id.toString()),
            isActive: true,
            scSell: IS_SC_STATUS[1]
          }
        },
        {
          "$lookup":
          {
            "from": "marketplaceitems",
            "localField": "bundle",
            "foreignField": "bundle",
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
              currencyStablecoin: "$currencyStablecoin.symbol",
              priceCurrency: "$priceCurrency",
              iconCurrency: "$currencyDefault.image",
              iconStablecoin: "$currencyStablecoin.image",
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
              scSell: "$scSell"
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
    // Calculate and set stablecoin prices.
    if (result[0]) {
      if (result[0].sell.currencyDefault.symbol != 'USDT' && result[0].sell.currencyDefault.symbol != null) {
        const getPrice = await getPriceRedis(result[0].sell.currencyDefault.symbol, 'USDT', 'kucoin')
        const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[0].sell.priceCurrency)).toFixed(2)
        getPrice ? result[0].sell.priceStablecoin = calPriceStablecoin.toString() : null
      }
      // Check isOwner of sell
      isOwner = result[0].sell.sellerId.equals(data.userId);

    }

    return {
      isOwner: isOwner,
      isBundle: isBundle,
      data: result[0] ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  updateMarketPlaceSell,
  listSellMarketPlace,
  cancelMarketPlaceSell,
  createMarketPlaceSell,
  detailMarketPlaceSellAgain,
  listMarketPlaceSellExpire,
  listMarketPlaceSellError,
  detailMarketPlaceSellError
}