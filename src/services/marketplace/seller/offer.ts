
import MarketplaceOfferModel from "../../../models/marketplaceOffer"
import MarketplaceSellModel from "../../../models/marketplaceSell"
import MarketplaceItemModel from "../../../models/marketplaceItem"
import MarketplaceBundleModel from "../../../models/marketplaceBundle"
import ProfileModel from "../../../models/profile"
import MarketplaceHistoryModel from "../../../models/marketplaceHistory"
import MarketplaceHistoryOfferModel from "../../../models/marketplaceHistoryOffer"
import {
  IListMarketPlaceOfferReceived,
  IListMarketPlaceOfferSend,
  IListMarketPlaceOfferCompleted,
  IDetailMarketPlaceOffer,
  ICreateCounterMarketPlaceOffer,
  IAcceptMarketPlaceOffer,
} from "../../../types/seller"
import { prepareQuery } from "../../../helpers/query"
import {
  IS_SC_STATUS,
  OFFER_STATUS,
  EVENT_NAME
} from "../../../consts/marketplace"
import {
  getEventId
} from "../../../helpers/marketplace"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listMarketPlaceOfferReceived = async (data: IListMarketPlaceOfferReceived) => {
  try {
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Filter seller id
    let query: any = {}
    query.seller = data.userId

    let search: any = { $match: {} }
    // Filter item or bundle name
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          $or: [{
            'marketplaceitem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }, {
            'marketplacebundle.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }]
        }
      }
    }
    // Count received marketplace offer
    const count = await MarketplaceOfferModel.aggregate(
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
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
                  "from": "profile",
                  "localField": "profile",
                  "foreignField": "_id",
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          ...search
        },
        {
          $group: {
            _id: {
              buyer: "$buyer",
              itemId: { $cond: [{ $eq: ['$bundle', null] }, '$marketplaceitem._id', '$marketplacebundle._id'] }
            },
            lastDoc: { $last: "$$ROOT" }
          }
        },
        {
          $count: "total"
        }
      ]
    )
    // Get received marketplace offer list
    const result = await MarketplaceOfferModel.aggregate(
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
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
          ...search
        },
        {
          $group: {
            _id: {
              buyer: "$buyer",
              itemId: { $cond: [{ $eq: ['$bundle', null] }, '$marketplaceitem._id', '$marketplacebundle._id'] }
            },
            lastDoc: { $last: "$$ROOT" }
          }
        },
        {
          $replaceRoot: { newRoot: '$lastDoc' }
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
          $project:
          {
            _id: 1,
            priceOffer: 1,
            currencyDefault: {
              _id: "$currencyDefault._id",
              currencyName: "$currencyDefault.currencyName",
              image: "$currencyDefault.image",
              symbol: "$currencyDefault.symbol",
              addressCoin: "$currencyDefault.addressCoin"
            },
            difference: 1,
            from: {
              _id: "$from._id",
              name: "$from.name",
              address: "$from.address",
            },
            to: {
              _id: "$to._id",
              name: "$to.name",
              address: "$to.address",
            },
            buyer: 1,
            seller: 1,
            priceCounter: 1,
            status: {
              $cond: {
                if: { $in: ["$status", [OFFER_STATUS[1], OFFER_STATUS[3]]] },
                then: {
                  $concat: ["$role", " ", "$status"]
                },
                else: "$status"
              }
            },
            sell: {
              _id: { $ifNull: ["$marketplacesell._id", null] },
              scSellId: { $ifNull: ["$marketplacesell.scSellId", null] },
              priceCurrency: { $ifNull: ["$marketplacesell.priceCurrency", null] }
            },
            isScOffer: 1,
            isCompleted: 1,
            isOffer: 1,
            createdAt: { $toLong: "$updatedAt" },
            updatedAt: { $toLong: "$updatedAt" },
            tokenId: "$marketplaceitem.tokenId",
            isBundle: { $cond: [{ $eq: ['$bundle', null] }, false, true] },
            item: {
              id: { $ifNull: ["$marketplaceitem._id", null] },
              name: { $ifNull: ["$marketplaceitem.name", null] },
              image: { $ifNull: ["$marketplaceitem.urlImage", null] },
              tokenId: { $ifNull: ["$marketplaceitem.tokenId", null] },
              nameOwner: { $ifNull: ["$marketplaceitem.profile.name", null] },
            },
            bundle: {
              id: { $ifNull: ["$marketplacebundle._id", null] },
              name: { $ifNull: ["$marketplacebundle.name", null] },
              description: { $ifNull: ["$marketplacebundle.description", null] },
              image: { $ifNull: ["$marketplacebundle.image", null] },
              createdAt: { $ifNull: [{ $toLong: "$marketplacebundle.createdAt" }, null] },
              updatedAt: { $ifNull: [{ $toLong: "$marketplacebundle.updatedAt" }, null] },
            }
          },
        },
      ]
    )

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

const listMarketPlaceOfferSend = async (data: IListMarketPlaceOfferSend) => {
  try {
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Filter buyer id
    let query: any = {}
    query.buyer = data.userId
    let search: any = { $match: {} }
    // Filter item or bundle name
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          $or: [{
            'marketplaceitem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }, {
            'marketplacebundle.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }]
        }
      }
    }
    // Count sended marketplace offer
    const count = await MarketplaceOfferModel.aggregate(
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
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
                  "from": "profile",
                  "localField": "profile",
                  "foreignField": "_id",
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          ...search
        },
        {
          $group: {
            _id: {
              $cond: [{ $eq: ['$bundle', null] }, '$marketplaceitem._id', '$marketplacebundle._id']
            },
            lastDoc: { $last: '$$ROOT' }
          }
        },
        {
          $count: "total"
        }
      ]
    )
    // Get sended marketplace offer list
    const result = await MarketplaceOfferModel.aggregate(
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
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
          ...search
        },
        {
          $group: {
            _id: {
              $cond: [{ $eq: ['$bundle', null] }, '$marketplaceitem._id', '$marketplacebundle._id']
            },
            lastDoc: { $last: '$$ROOT' }
          }
        },
        {
          $replaceRoot: { newRoot: '$lastDoc' }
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
          $project:
          {
            _id: 1,
            priceOffer: 1,
            currencyDefault: {
              _id: "$currencyDefault._id",
              currencyName: "$currencyDefault.currencyName",
              image: "$currencyDefault.image",
              symbol: "$currencyDefault.symbol",
              addressCoin: "$currencyDefault.addressCoin"
            },
            difference: 1,
            from: {
              _id: "$from._id",
              name: "$from.name",
              address: "$from.address",
            },
            to: {
              _id: "$to._id",
              name: "$to.name",
              address: "$to.address",

            },
            buyer: 1,
            seller: 1,
            priceCounter: 1,
            status: {
              $cond: {
                if: { $in: ["$status", [OFFER_STATUS[1], OFFER_STATUS[3]]] },
                then: {
                  $concat: ["$role", " ", "$status"]
                },
                else: "$status"
              }
            },
            sell: {
              _id: { $ifNull: ["$marketplacesell._id", null] },
              scSellId: { $ifNull: ["$marketplacesell.scSellId", null] },
              priceCurrency: { $ifNull: ["$marketplacesell.priceCurrency", null] }
            },
            isScOffer: 1,
            isCompleted: 1,
            isOffer: 1,
            createdAt: { $toLong: "$updatedAt" },
            updatedAt: { $toLong: "$updatedAt" },
            tokenId: "$marketplaceitem.tokenId",
            isBundle: { $cond: [{ $eq: ['$bundle', null] }, false, true] },
            item: {
              id: { $ifNull: ["$marketplaceitem._id", null] },
              name: { $ifNull: ["$marketplaceitem.name", null] },
              image: { $ifNull: ["$marketplaceitem.urlImage", null] },
              tokenId: { $ifNull: ["$marketplaceitem.tokenId", null] },
              nameOwner: { $ifNull: ["$marketplaceitem.profile.name", null] },
            },
            bundle: {
              id: { $ifNull: ["$marketplacebundle._id", null] },
              name: { $ifNull: ["$marketplacebundle.name", null] },
              description: { $ifNull: ["$marketplacebundle.description", null] },
              image: { $ifNull: ["$marketplacebundle.image", null] },
              createdAt: { $ifNull: [{ $toLong: "$marketplacebundle.createdAt" }, null] },
              updatedAt: { $ifNull: [{ $toLong: "$marketplacebundle.updatedAt" }, null] },
            }
          },
        },
      ]
    )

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

const listMarketPlaceOfferCompleted = async (data: IListMarketPlaceOfferCompleted) => {
  try {
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":1}') : { createdAt: 1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Filter buyer or seller id
    let query: any = {
      $or: [
        { buyer: data.userId },
        { seller: data.userId }
      ],
      isCompleted: true
    };
    // Filter item or bundle name
    let search: any = { $match: {} }
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          $or: [{
            'marketplaceitem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }, {
            'marketplacebundle.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }]
        }
      }
    }
    // Count completed marketplace offer
    const count = await MarketplaceOfferModel.aggregate(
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
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
                  "from": "profile",
                  "localField": "profile",
                  "foreignField": "_id",
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          ...search
        },
        {
          $group: {
            _id: {
              $cond: [{ $eq: ['$bundle', null] }, '$marketplaceitem._id', '$marketplacebundle._id']
            },
            lastDoc: { $last: '$$ROOT' }
          }
        },
        {
          $count: "total"
        }
      ]
    )
    // Get marketplace offer completed list
    const result = await MarketplaceOfferModel.aggregate(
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
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
          ...search
        },
        {
          $group: {
            _id: {
              $cond: [{ $eq: ['$bundle', null] }, '$marketplaceitem._id', '$marketplacebundle._id']
            },
            lastDoc: { $last: '$$ROOT' }
          }
        },
        {
          $replaceRoot: { newRoot: '$lastDoc' }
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
          $project:
          {
            _id: 1,
            priceOffer: 1,
            currencyDefault: {
              _id: "$currencyDefault._id",
              currencyName: "$currencyDefault.currencyName",
              image: "$currencyDefault.image",
              symbol: "$currencyDefault.symbol",
              addressCoin: "$currencyDefault.addressCoin"
            },
            difference: 1,
            from: {
              _id: "$from._id",
              name: "$from.name",
              address: "$from.address"
            },
            to: {
              _id: "$to._id",
              name: "$to.name",
              address: "$to.address"
            },
            buyer: 1,
            seller: 1,
            priceCounter: 1,
            status: {
              $cond: {
                if: { $in: ["$status", [OFFER_STATUS[1], OFFER_STATUS[3]]] },
                then: {
                  $concat: ["$role", " ", "$status"]
                },
                else: "$status"
              }
            },
            sell: {
              _id: { $ifNull: ["$marketplacesell._id", null] },
              scSellId: { $ifNull: ["$marketplacesell.scSellId", null] },
              priceCurrency: { $ifNull: ["$marketplacesell.priceCurrency", null] },
            },
            isScOffer: 1,
            isCompleted: 1,
            isOffer: 1,
            createdAt: { $toLong: "$updatedAt" },
            updatedAt: { $toLong: "$updatedAt" },
            tokenId: "$marketplaceitem.tokenId",
            isBundle: { $cond: [{ $eq: ['$bundle', null] }, false, true] },
            item: {
              id: { $ifNull: ["$marketplaceitem._id", null] },
              name: { $ifNull: ["$marketplaceitem.name", null] },
              image: { $ifNull: ["$marketplaceitem.urlImage", null] },
              tokenId: { $ifNull: ["$marketplaceitem.tokenId", null] },
              nameOwner: { $ifNull: ["$marketplaceitem.profile.name", null] },
            },
            bundle: {
              id: { $ifNull: ["$marketplacebundle._id", null] },
              name: { $ifNull: ["$marketplacebundle.name", null] },
              description: { $ifNull: ["$marketplacebundle.description", null] },
              image: { $ifNull: ["$marketplacebundle.image", null] },
              createdAt: { $ifNull: [{ $toLong: "$marketplacebundle.createdAt" }, null] },
              updatedAt: { $ifNull: [{ $toLong: "$marketplacebundle.updatedAt" }, null] },
            }
          },
        },
      ]
    )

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

const detailMarketPlaceOffer = async (data: IDetailMarketPlaceOffer) => {
  try {
    const result: any = {}
    let query: any = {}
    if (data.isBundle == true || data.isBundle == "true") {
      // Filter bundle id in case bundle
      query.bundle = ObjectId(data.itemOrBundelId)
    } else {
      // Filter item id in case item
      query.item = ObjectId(data.itemOrBundelId)
    }
    // Filter buyer id
    if (data.buyerId) {
      query.buyer = ObjectId(data.buyerId)
    }
    // Get marketplace bundle 
    const resultBundle = await MarketplaceBundleModel.findOne({ _id: ObjectId(data.itemOrBundelId) }).select({
      _id: 1,
      name: 1,
      image: 1,
      description: 1
    }).lean()
    // Get marketplace item 
    const resultItem = await MarketplaceItemModel.findOne({ _id: ObjectId(data.itemOrBundelId) }).select({
      _id: 1,
      name: 1,
      urlImage: 1,
      description: 1
    }).lean()
    // Set marketplace bundle and item
    result.bundle = {
      _id: resultBundle ? resultBundle._id : null,
      name: resultBundle ? resultBundle.name : null,
      urlImage: resultBundle ? resultBundle.image : null,
      description: resultBundle ? resultBundle.description : null
    }
    result.item = {
      _id: resultItem ? resultItem._id : null,
      name: resultItem ? resultItem.name : null,
      urlImage: resultItem ? [resultItem.urlImage] : null,
      description: resultItem ? resultItem.description : null
    }
    // Get marketplace offer 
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
            "from": "marketplacesells",
            "localField": "sell",
            "foreignField": "_id",
            "as": "sell"
          }
        },
        { "$unwind": { "path": "$sell", "preserveNullAndEmptyArrays": true } },
        {
          $sort: { createdAt: -1 }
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
              address: "$from.address"
            },
            to: {
              _id: "$to._id",
              name: "$to.name",
              image: "$to.image",
              address: "$to.address"
            },
            priceCounter: 1,
            status: {
              $cond: {
                if: { $in: ["$status", [OFFER_STATUS[1], OFFER_STATUS[3]]] },
                then: {
                  $concat: ["$role", " ", "$status"]
                },
                else: "$status"
              }
            },
            sell: {
              _id: "$sell._id",
              scSellId: "$sell.scSellId",
            },
            isScOffer: 1,
            isCompleted: 1,
            createdAt: { $toLong: "$updatedAt" },
            updatedAt: { $toLong: "$updatedAt" },
          },
        },
      ]
    )
    result.offer = resultOffer

    // Check bundle or item is exists
    if (resultOffer.length == 0 && (data.isBundle == true || data.isBundle == "true")) {
      throw `Bundle is not found!. Please try again.`
    }
    if (resultOffer.length == 0 && (data.isBundle == false || data.isBundle == "false")) {
      throw `Item is not found!. Please try again.`
    }
    // Set lastStatus in to response
    result.lastStatus = resultOffer[0].status

    return {
      data: result,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createCounterMarketPlaceOffer = async (data: ICreateCounterMarketPlaceOffer) => {
  try {
    const marketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(data.sell.toString())
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1 }).lean()

    // Validate Sell Data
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

    let isBundle = false
    if (data.bundle) {
      isBundle = true
    }

    // Validate Item or Bundle Data
    if (isBundle) {
      const marketBundle = await MarketplaceBundleModel.findOne({
        _id: ObjectId(data.bundle.toString())
      }).select({ _id: 1, active: 1, createdBy: 1 }).lean()
      if (!marketBundle) {
        throw `bundle is not found`
      }
      if (marketBundle.active == false) {
        throw `The bundle is not available`
      }
      if (marketBundle.createdBy.toString() != data.userId.toString()) {
        throw `You are not an owner`
      }
    } else {
      const marketItem = await MarketplaceItemModel.findOne({
        _id: ObjectId(data.item.toString())
      }).select({ _id: 1, active: 1, sellerId: 1 }).lean()
      if (!marketItem) {
        throw `item is not found`
      }
      if (marketItem.active == false) {
        throw `The item is not available`
      }
      if (marketItem.sellerId.toString() != data.userId.toString()) {
        throw `You are not an owner`
      }
    }

    const toProfile = ProfileModel.findOne({
      _id: ObjectId(data.userId.toString())
    }).select({ _id: 1, name: 1 }).lean()
    if (!toProfile) {
      throw `profile 'to' is not found`
    }

    const offerId = new ObjectId()
    const dateTime = new Date().getTime()
    const result: any = new MarketplaceOfferModel({
      _id: offerId,
      item: isBundle ? null : data.item,
      bundle: isBundle ? data.bundle : null,
      currencyDefault: marketSell.currencyDefault,
      priceCounter: data.priceCounter,
      txHash: data.txHash,
      from: data.userId,
      to: data.to,
      buyer: data.to,
      seller: data.userId,
      role: 'Seller',
      sell: data.sell,
      isOffer: false,
      isScOffer: IS_SC_STATUS[0],
      status: OFFER_STATUS[0],
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[14])

    const historyData = new MarketplaceHistoryModel({
      offer: result._id,
      item: isBundle ? null : data.item,
      bundle: isBundle ? data.bundle : null,
      sell: data.sell,
      event: eventId,
      price: data.priceCounter,
      currency: marketSell.currencyDefault,
      to: data.to,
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
      to: data.to,
      sell: data.sell,
      event: eventId,
      createdAt: dateTime,
      offer: result._id,
    })
    await historyOfferData.save()

    return {
      ...result._doc,
      message: `The counter offer was created for the marketplace. Please wait to confirm the transaction from the smart contract.`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const acceptMarketPlaceOffer = async (data: IAcceptMarketPlaceOffer) => {
  try {
    const marketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(data.sell.toString())
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1 }).lean()

    // Validate Sell Data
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

    let isBundle = false
    if (data.bundle) {
      isBundle = true
    }

    // Validate Item or Bundle Data
    if (isBundle) {
      const marketBundle = await MarketplaceBundleModel.findOne({
        _id: ObjectId(data.bundle.toString())
      }).select({ _id: 1, active: 1, createdBy: 1 }).lean()
      if (!marketBundle) {
        throw `bundle is not found`
      }
      if (marketBundle.active == false) {
        throw `The bundle is not available`
      }
      if (marketBundle.createdBy.toString() != data.userId.toString()) {
        throw `You are not an owner`
      }
    } else {
      const marketItem = await MarketplaceItemModel.findOne({
        _id: ObjectId(data.item.toString())
      }).select({ _id: 1, active: 1, sellerId: 1 }).lean()
      if (!marketItem) {
        throw `item is not found`
      }
      if (marketItem.active == false) {
        throw `The item is not available`
      }
      if (marketItem.active == false) {
        throw `The item is not available`
      }
      if (marketItem.sellerId.toString() != data.userId.toString()) {
        throw `You are not an owner`
      }
    }

    const toProfile = ProfileModel.findOne({
      _id: ObjectId(data.userId.toString())
    }).select({ _id: 1, name: 1 }).lean()
    if (!toProfile) {
      throw `profile 'to' is not found`
    }

    const offerId = new ObjectId()
    const dateTime = new Date().getTime()
    const result: any = new MarketplaceOfferModel({
      _id: offerId,
      item: isBundle ? null : data.item,
      bundle: isBundle ? data.bundle : null,
      currencyDefault: marketSell.currencyDefault,
      priceOffer: data.priceOffer,
      txHash: data.txHash,
      from: data.userId,
      to: data.to,
      buyer: data.to,
      seller: data.userId,
      role: 'Seller',
      sell: data.sell,
      isOffer: false,
      isScOffer: IS_SC_STATUS[0],
      status: OFFER_STATUS[0],
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[15])

    const historyData = new MarketplaceHistoryModel({
      offer: result._id,
      item: isBundle ? null : data.item,
      bundle: isBundle ? data.bundle : null,
      sell: data.sell,
      event: eventId,
      price: data.priceOffer,
      currency: marketSell.currencyDefault,
      to: data.to,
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
      to: data.to,
      sell: data.sell,
      event: eventId,
      createdAt: dateTime,
      offer: result._id,
    })
    await historyOfferData.save()

    return {
      ...result._doc,
      message: `The counter offer was created for the marketplace. Please wait to confirm the transaction from the smart contract.`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listMarketPlaceOfferReceived,
  listMarketPlaceOfferSend,
  listMarketPlaceOfferCompleted,
  detailMarketPlaceOffer,
  createCounterMarketPlaceOffer,
  acceptMarketPlaceOffer,
}