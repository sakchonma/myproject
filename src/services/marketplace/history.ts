
import MarketplaceHistoryModel from "../../models/marketplaceHistory"
import MarketPlaceItemModel from "../../models/marketplaceItem"
import MarketPlaceBundleModel from "../../models/marketplaceBundle"
import ProfileModel from "../../models/profile"
import MarketplaceHistoryBuyAndSellModel from "../../models/marketplaceHistoryBuyAndSell"
import MarketplaceHistoryTransferModel from "../../models/marketplaceHistoryTransfer"
import MarketplaceHistoryBuyModel from "../../models/marketplaceHistoryBuy"
import MarketplaceHistorySellModel from "../../models/marketplaceHistorySell"
import MarketplaceHistoryOfferModel from "../../models/marketplaceHistoryOffer"
import {
  IListMarketPlaceHistory,
  IListEventMarketPlaceHistory,
  IListOwnerMarketPlaceHistory,
  IListMarketPlaceHistoryBuyAndSell,
  IListMarketPlaceItemHistoryTransfer,
  IListMarketPlaceHistoryBuy,
  IListMarketPlaceSellHistory,
  IListMarketPlaceOfferHistory
} from "../../types/marketplaceHistory"
import { prepareQuery } from "../../helpers/query"
import { IS_SC_STATUS } from "../../consts/marketplace"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listMarketPlaceHistory = async (data: IListMarketPlaceHistory) => {
  try {
    let query = {}
    if (data.item) {
      const foundItem = await MarketPlaceItemModel.findOne({ _id: data.item }).select({ _id: 1 }).lean()
      if (!foundItem) {
        throw `Item is not found!. Please try again.`
      }
      query = {
        item: ObjectId(data.item.toString())
      }
    } else {
      const foundBundle = await MarketPlaceBundleModel.findOne({ _id: data.bundle }).select({ _id: 1 }).lean()
      if (!foundBundle) {
        throw `Bundle is not found!. Please try again.`
      }
      query = {
        bundle: ObjectId(data.bundle.toString())
      }
    }
    const foundHistory = await MarketplaceHistoryModel.aggregate([
      {
        $match: {
          ...query
        }
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "as": "from"
        }
      },
      { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "to",
          "foreignField": "_id",
          "as": "to"
        }
      },
      { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          id: '$_id',
          event: '$event',
          item: '$item',
          bundle: '$bundle',
          price: '$price',
          currency: '$currency',
          from: {
            id: '$from._id',
            name: '$from.name',
            address: '$from.address'
          },
          to: {
            id: '$to._id',
            name: '$to.name',
            address: '$to.address'
          },
          createdAt: {
            $toLong: '$createdAt'
          },
          updatedAt: {
            $toLong: '$updatedAt'
          }
        }
      }
    ])

    return {
      data: foundHistory
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listEventMarketPlaceHistory = async (data: IListEventMarketPlaceHistory) => {
  try {
    // Declare variable for query
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    let query: any = {}

    query.event = ObjectId(data.eventId.toString())

    if (data.status) {
      query.statusSc = data.status
    }

    const count: number = await MarketplaceHistoryModel.countDocuments(query)

    const result = await MarketplaceHistoryModel.aggregate([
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
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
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
          "from": "marketplacesells",
          "localField": "sell",
          "foreignField": "_id",
          "as": "marketplacesell"
        }
      },
      { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "marketplaceoffers",
          "localField": "offer",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "profiles",
                "localField": "from",
                "foreignField": "_id",
                "as": "from"
              },
            },
            { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
            {
              "$lookup":
              {
                "from": "profiles",
                "localField": "to",
                "foreignField": "_id",
                "as": "to"
              },
            },
            { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplaceoffer"
        }
      },
      { "$unwind": { "path": "$marketplaceoffer", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          id: '$_id',
          statusSc: '$statusSc',
          messageSc: '$messageSc',
          createdAt: {
            $toLong: '$createdAt'
          },
          event: {
            _id: "$event._id",
            eventName: "$event.eventName",
            subEvent: "$event.subEvent",
          },
          item: {
            _id: "$marketplaceitem._id",
            name: "$marketplaceitem.name"
          },
          bundle: {
            _id: "$marketplacebundle._id",
            name: "$marketplacebundle.name"
          },
          sell: {
            _id: "$marketplacesell._id",
            priceCurrency: "$marketplacesell.priceCurrency"
          },
          offer: {
            _id: "$marketplaceoffer._id",
            priceOffer: "$marketplaceoffer.priceOffer",
            from: {
              id: '$marketplaceoffer.from._id',
              name: '$marketplaceoffer.from.name',
              address: '$marketplaceoffer.from.address'
            },
            to: {
              id: '$marketplaceoffer.to._id',
              name: '$marketplaceoffer.to.name',
              address: '$marketplaceoffer.to.address'
            }
          }
        }
      }
    ])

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

const listOwnerMarketPlaceHistory = async (data: IListOwnerMarketPlaceHistory) => {
  try {
    let search: any = { $match: {} }
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    if (
      data &&
      data.search
    ) {
      search = {
        $match: { 'event.eventName': { '$regex': await prepareQuery(data.search), '$options': 'i' } }
      }
    }
    const profileData = await ProfileModel.findOne({ _id: data.userId }).select({ name: 1 }).lean()

    const statusSc = [IS_SC_STATUS[1], IS_SC_STATUS[2], null];

    const query: any = {
      $or: [
        { $and: [{ profile: data.userId }, { statusSc: { $in: statusSc } }] },
        { $and: [{ to: data.userId }, { statusSc: { $in: statusSc } }] }
      ]
    };

    if (data.eventId) {
      query.event = ObjectId(data.eventId.toString())
    }
    if (data.status) {
      query.statusSc = { '$regex': await prepareQuery(data.status), '$options': 'i' }
    }

    const count = await MarketplaceHistoryModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          event: {
            eventName: "$event.eventName",
          }
        }
      },
      {
        ...search
      },
      {
        $count: "total"
      }
    ])

    const result = await MarketplaceHistoryModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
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
          "from": "marketplaceoffers",
          "localField": "offer",
          "foreignField": "_id",
          "as": "marketplaceoffer"
        }
      },
      { "$unwind": { "path": "$marketplaceoffer", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "stablecoins",
          "localField": "currency",
          "foreignField": "_id",
          "as": "currency"
        }
      },
      { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "as": "from"
        }
      },
      { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "to",
          "foreignField": "_id",
          "as": "to"
        }
      },
      { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          id: '$_id',
          item: {
            name: "$marketplaceitem.name",
            image: "$marketplaceitem.urlImage"
          },
          bundle: {
            name: "$marketplacebundle.name",
            image: "$marketplacebundle.image"
          },
          offer: {
            priceOffer: {
              $ifNull: ["$marketplaceoffer.priceOffer", "$marketplaceoffer.priceCounter"]
            }
          },
          event: {
            eventName: "$event.eventName",
          },
          price: 1,
          currency: {
            name: "$currency.symbol",
            image: "$currency.image"
          },
          fromProfile: {
            name: "$from.name",
            address: "$from.address"
          },
          toProfile: {
            name: "$to.name",
            address: "$to.address"
          },
          profile: {
            name: profileData.name
          },
          statusSc: '$statusSc',
          createdAt: {
            $toLong: '$createdAt'
          }
        }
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
    ])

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

const listMarketPlaceHistoryBuyAndSell = async (data: IListMarketPlaceHistoryBuyAndSell) => {
  try {
    let search: any = { $match: {} }
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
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
    const profileData = await ProfileModel.findOne({ _id: data.userId }).select({ name: 1 }).lean()

    const statusSc = [IS_SC_STATUS[1], IS_SC_STATUS[2], null];

    const query: any = {
      $or: [
        { $and: [{ from: data.userId }, { statusSc: { $in: statusSc } }] },
        { $and: [{ to: data.userId }, { statusSc: { $in: statusSc } }] }
      ]
    };

    const count = await MarketplaceHistoryBuyAndSellModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          event: {
            eventName: "$event.eventName",
          }
        }
      },
      {
        ...search
      },
      {
        $count: "total"
      }
    ])

    const result = await MarketplaceHistoryBuyAndSellModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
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
          "from": "marketplaceoffers",
          "localField": "offer",
          "foreignField": "_id",
          "as": "marketplaceoffer"
        }
      },
      { "$unwind": { "path": "$marketplaceoffer", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "stablecoins",
          "localField": "currency",
          "foreignField": "_id",
          "as": "currency"
        }
      },
      { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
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
          "from": "profiles",
          "localField": "to",
          "foreignField": "_id",
          "as": "to"
        }
      },
      { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          id: '$_id',
          item: {
            name: "$marketplaceitem.name",
            image: "$marketplaceitem.urlImage"
          },
          bundle: {
            name: "$marketplacebundle.name",
            image: "$marketplacebundle.image"
          },
          offer: {
            priceOffer: {
              $ifNull: ["$marketplaceoffer.priceOffer", "$marketplaceoffer.priceCounter"]
            }
          },
          event: {
            eventName: "$event.eventName",
          },
          price: 1,
          currency: {
            name: "$currency.symbol",
            image: "$currency.image"
          },
          fromProfile: {
            name: "$from.name",
            address: "$from.address"
          },
          toProfile: {
            name: "$to.name",
            address: "$to.address"
          },
          profile: {
            name: profileData.name
          },
          statusSc: '$statusSc',
          createdAt: {
            $toLong: '$createdAt'
          }
        }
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
    ])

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

const listMarketPlaceItemHistoryTransfer = async (data: IListMarketPlaceItemHistoryTransfer) => {
  try {
    // Extract input parameters or use default values if not provided
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Create a query object based on contractAddress and tokenId
    let query: any = {}
    query.contractAddress = data.contractAddress
    query.tokenId = data.tokenId

    // Count the number of matching documents in the MarketplaceHistoryTransfer collection
    const count: number = await MarketplaceHistoryTransferModel.countDocuments(query)

    // Aggregate data from MarketplaceHistoryTransfer collections
    const result = await MarketplaceHistoryTransferModel.aggregate([
      {
        $match: query
      },
      {
        // Lookup 'owner' information from the 'profiles' collection
        "$lookup":
        {
          "from": "profiles",
          "localField": "owner",
          "foreignField": "_id",
          "as": "owner"
        }
      },
      { "$unwind": { "path": "$owner", "preserveNullAndEmptyArrays": true } },
      {
        // Lookup 'buyer' information from the 'profiles' collection
        "$lookup":
        {
          "from": "profiles",
          "localField": "buyer",
          "foreignField": "_id",
          "as": "buyer"
        }
      },
      { "$unwind": { "path": "$buyer", "preserveNullAndEmptyArrays": true } },
      {
        // Lookup 'currency' information from the 'stablecoins' collection
        "$lookup":
        {
          "from": "stablecoins",
          "localField": "additionalData.currency",
          "foreignField": "_id",
          "as": "currency"
        }
      },
      { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
      {
        // Project specific fields and convert createdAt to Unix timestamp
        $project: {
          _id: 0,
          owner: {
            name: "$owner.name",
            address: "$owner.address"
          },
          buyer: {
            name: "$buyer.name",
            address: "$buyer.address"
          },
          addressOwner: "$addressOwner",
          addressBuyer: "$addressBuyer",
          price: "$additionalData.price",
          currency: "$currency.symbol",
          createdAt: {
            $toLong: '$createdAt'
          }
        }
      },
      {
        // Sort the results based on createdAt in descending order
        $sort: sort
      },
      {
        // Skip a certain number of documents based on pagination
        $skip: skip
      },
      {
        // Limit the number of documents returned based on the page size
        $limit: limit
      },
    ])

    // Return the result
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

const listMarketPlaceHistoryBuy = async (data: IListMarketPlaceHistoryBuy) => {
  try {
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Check if status is invalid ["Pending", "Error", "Success"]
    if (data.status && !IS_SC_STATUS.includes(data.status)) {
      throw `status is invalid`
    }
    // Define query (scStatus)
    let query: any = {}
    if (data.status) {
      query.scStatus = data.status
    }
    // Get count of MarketplaceHistoryBuy data
    const count: number = await MarketplaceHistoryBuyModel.countDocuments(query)
    // Get list of MarketplaceHistoryBuy data
    const result = await MarketplaceHistoryBuyModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "marketplaceitems",
          "localField": "item",
          "foreignField": "_id",
          "as": "marketplaceitem"
        }
      },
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
          "from": "profiles",
          "localField": "seller",
          "foreignField": "_id",
          "as": "seller"
        }
      },
      { "$unwind": { "path": "$seller", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "buyer",
          "foreignField": "_id",
          "as": "buyer"
        }
      },
      { "$unwind": { "path": "$buyer", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "marketplacesells",
          "localField": "sell",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup": {
                "from": "stablecoins",
                "localField": "currencyDefault",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "sell"
        }
      },
      { "$unwind": { "path": "$sell", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "marketplacebuys",
          "localField": "buy",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup": {
                "from": "marketplaceoffers",
                "localField": "offer",
                "foreignField": "_id",
                "pipeline": [
                  {
                    "$lookup": {
                      "from": "stablecoins",
                      "localField": "currencyDefault",
                      "foreignField": "_id",
                      "as": "currency"
                    }
                  },
                  { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
                ],
                "as": "offer"
              }
            },
            { "$unwind": { "path": "$offer", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "buy"
        }
      },
      { "$unwind": { "path": "$buy", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          scText: { $ifNull: ["$scText", null] },
          scStatus: { $ifNull: ["$scStatus", null] },
          item: {
            $cond: [
              { $eq: ['$bundle', null] },
              {
                name: { $arrayElemAt: ["$marketplaceitem.name", 0] },
                image: { $arrayElemAt: ["$marketplaceitem.urlImage", 0] }
              },
              null
            ]
          },
          bundle: {
            $cond: [
              { $ne: ['$bundle', null] },
              {
                name: "$marketplacebundle.name",
                image: "$marketplacebundle.image"
              },
              null
            ]
          },
          seller: {
            name: { $ifNull: ["$seller.name", null] },
            address: { $ifNull: ["$seller.address", null] }
          },
          buyer: {
            name: { $ifNull: ["$buyer.name", null] },
            address: { $ifNull: ["$buyer.address", null] }
          },
          sell: {
            priceCurrency: { $ifNull: ["$sell.priceCurrency", null] },
            currencyDefault: { $ifNull: ["$sell.currency.symbol", null] }
          },
          offer: {
            priceOffer: { $ifNull: ["$buy.offer.priceOffer", null] },
            currency: { $ifNull: ["$buy.offer.currency.symbol", null] },
            difference: { $ifNull: ["$buy.offer.difference", null] }
          },
          event: {
            name: { $ifNull: ["$event.eventName", null] },
          },
          createdAt: { $ifNull: [{ $toLong: '$createdAt' }, null] },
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
      },
    ])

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

const listMarketPlaceSellHistory = async (data: IListMarketPlaceSellHistory) => {
  try {
    // Initialize page, sort, limit, and skip based on input data
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 };
    const limit = data.limit ? data.limit : 10;
    const skip = page <= 1 ? 0 : ((page - 1) * limit);

    // Create a query object to filter marketplace sell history records
    let query: any = {};
    query.seller = data.userId;
    if (data.status || data.status === IS_SC_STATUS[1] || data.status === IS_SC_STATUS[2]) {
      query.scStatus = data.status;
    }

    // Count the total number of matching records
    const count: number = await MarketplaceHistorySellModel.countDocuments(query);

    // Use aggregation pipeline to join data from multiple collections
    const result = await MarketplaceHistorySellModel.aggregate([
      {
        $match: query
      },
      // Join with "profiles" collection
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "seller",
          "foreignField": "_id",
          "as": "seller"
        }
      },
      { "$unwind": { "path": "$seller", "preserveNullAndEmptyArrays": true } },
      // Join with "marketplaceitems" collection
      {
        "$lookup":
        {
          "from": "marketplaceitems",
          "localField": "item",
          "foreignField": "_id",
          "as": "marketplaceitem"
        }
      },
      // Join with "marketplacebundles" collection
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
      // Join with "marketplacesells" collection and "stablecoins" collection
      {
        "$lookup":
        {
          "from": "marketplacesells",
          "localField": "sell",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currencyDefault",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplacesell"
        }
      },
      { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
      // Join with "events" collection
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
      // Project the desired fields
      {
        $project: {
          _id: 0,
          scText: "$scText",
          scStatus: "$scStatus",
          seller: {
            name: "$seller.name",
            address: "$seller.address"
          },
          item: {
            $cond: [
              { $eq: ['$bundle', null] },
              {
                name: { $arrayElemAt: ["$marketplaceitem.name", 0] },
                image: { $arrayElemAt: ["$marketplaceitem.urlImage", 0] }
              },
              null
            ]
          },
          bundle: {
            $cond: [
              { $ne: ['$bundle', null] },
              {
                name: "$marketplacebundle.name",
                image: "$marketplacebundle.image"
              },
              null
            ]
          },
          sell: {
            priceCurrency: {
              $ifNull: ["$marketplacesell.priceCurrency", null]
            },
            currencyDefault: {
              $ifNull: ["$marketplacesell.currency.symbol", null]
            }
          },
          event: {
            name: {
              $ifNull: ["$event.eventName", null]
            },
          },
          createdAt: {
            $toLong: '$createdAt'
          }
        }
      },
      // Sort, skip, and limit the results
      {
        $sort: sort
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
    ]);

    // Return the result
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    // Handle errors gracefully
    throw error.message ? error.message : error;
  }
}

const listMarketPlaceOfferHistory = async (data: IListMarketPlaceOfferHistory) => {
  try {
    // Initialize page, sort, limit, and skip based on input data
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 };
    const limit = data.limit ? data.limit : 10;
    const skip = page <= 1 ? 0 : ((page - 1) * limit);

    // Create a query object to filter marketplace sell history records
    let query: any = {};
    query.from = data.userId;
    if (data.status || data.status === IS_SC_STATUS[1] || data.status === IS_SC_STATUS[2]) {
      query.scStatus = data.status;
    }
    if (data.eventId) {
      query.event = ObjectId(data.eventId.toString())
    }

    // Count the total number of matching records
    const count: number = await MarketplaceHistoryOfferModel.countDocuments(query);

    // Use aggregation pipeline to join data from multiple collections
    const result = await MarketplaceHistoryOfferModel.aggregate([
      {
        $match: query
      },
      // Join with "profiles" collection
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
          "from": "profiles",
          "localField": "to",
          "foreignField": "_id",
          "as": "to"
        }
      },
      { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "marketplaceitems",
          "localField": "item",
          "foreignField": "_id",
          "as": "marketplaceitem"
        }
      },
      // Join with "marketplacebundles" collection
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
      // Join with "marketplacesells" collection and "stablecoins" collection
      {
        "$lookup":
        {
          "from": "marketplacesells",
          "localField": "sell",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currencyDefault",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplacesell"
        }
      },
      { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
      // Join with "marketplaceoffers" collection and "stablecoins" collection
      {
        "$lookup":
        {
          "from": "marketplaceoffers",
          "localField": "offer",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currencyDefault",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplaceoffer"
        }
      },
      { "$unwind": { "path": "$marketplaceoffer", "preserveNullAndEmptyArrays": true } },
      // Join with "events" collection
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
      // Project the desired fields
      {
        $project: {
          _id: 0,
          scText: "$scText",
          scStatus: "$scStatus",
          item: {
            $cond: [
              { $eq: ['$bundle', null] },
              {
                name: { $arrayElemAt: ["$marketplaceitem.name", 0] },
                image: { $arrayElemAt: ["$marketplaceitem.urlImage", 0] }
              },
              null
            ]
          },
          bundle: {
            $cond: [
              { $ne: ['$bundle', null] },
              {
                name: "$marketplacebundle.name",
                image: "$marketplacebundle.image"
              },
              null
            ]
          },
          from: {
            name: "$from.name",
            address: "$from.address"
          },
          to: {
            name: "$to.name",
            address: "$to.address"
          },
          sell: {
            priceCurrency: {
              $ifNull: ["$marketplacesell.priceCurrency", null]
            },
            currencyDefault: {
              $ifNull: ["$marketplacesell.currency.symbol", null]
            }
          },
          offer: {
            priceOffer: {
              $ifNull: ["$marketplaceoffer.priceOffer", null]
            },
            currencyDefault: {
              $ifNull: ["$marketplaceoffer.currency.symbol", null]
            },
            priceCounter: {
              $ifNull: ["$marketplaceoffer.priceCounter", null]
            }
          },
          event: {
            name: {
              $ifNull: ["$event.eventName", null]
            },
          },
          createdAt: {
            $toLong: '$createdAt'
          }
        }
      },
      // Sort, skip, and limit the results
      {
        $sort: sort
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
    ]);

    // Return the result
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    // Handle errors gracefully
    throw error.message ? error.message : error;
  }
}

export {
  listMarketPlaceHistory,
  listEventMarketPlaceHistory,
  listOwnerMarketPlaceHistory,
  listMarketPlaceHistoryBuyAndSell,
  listMarketPlaceItemHistoryTransfer,
  listMarketPlaceHistoryBuy,
  listMarketPlaceSellHistory,
  listMarketPlaceOfferHistory
}